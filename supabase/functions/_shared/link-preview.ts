import { normaliseSubmissionUrl } from './submission-url.ts'

const maxHtmlBytes = 1_048_576
const maxImageBytes = 2_097_152
type ResolveDns = (hostname: string, recordType: 'A' | 'AAAA') => Promise<string[]>

export function publicAddress(address: string): boolean {
  if (address.includes(':')) {
    // Only global-unicast IPv6 is eligible. This excludes loopback, ULA,
    // link-local and IPv4-mapped addresses.
    return /^[23][0-9a-f]{3}:/i.test(address)
      && !/^2001:0?db8:/i.test(address)
      && !/^2001:(?:0{1,4}:|:)/i.test(address) // Teredo can tunnel IPv4 destinations.
      && !/^2002:/i.test(address) // 6to4 can encode private IPv4 destinations.
  }
  const octets = address.split('.').map(Number)
  if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false
  const [a, b, c] = octets
  return a > 0 && a < 224 && a !== 10 && a !== 127
    && !(a === 100 && b >= 64 && b <= 127)
    && !(a === 169 && b === 254)
    && !(a === 172 && b >= 16 && b <= 31)
    && !(a === 192 && (b === 168 || b === 0 || (b === 88 && c === 99) || (b === 0 && c === 2)))
    && !(a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100)))
    && !(a === 203 && b === 0 && c === 113)
  }

export async function safeUrl(raw: string, resolveDns: ResolveDns): Promise<{ url: URL; address: string }> {
  const url = new URL(normaliseSubmissionUrl(raw))
  // DNS is checked before every request, including redirects and image hosts.
  // Fetch is never permitted to follow redirects itself.
  const results = await Promise.allSettled([
    resolveDns(url.hostname, 'A'), resolveDns(url.hostname, 'AAAA'),
  ])
  const addresses = results.flatMap((result) => result.status === 'fulfilled' ? result.value : [])
  if (!addresses.length || addresses.some((address) => !publicAddress(address))) throw new Error('Non-public preview destination')
  return { url, address: addresses.find((address) => !address.includes(':')) ?? addresses[0] }
}

function appendBytes(first: Uint8Array, second: Uint8Array): Uint8Array {
  const combined = new Uint8Array(first.length + second.length)
  combined.set(first)
  combined.set(second, first.length)
  return combined
}

class SocketReader {
  private pending = new Uint8Array(0)
  private readonly connection: Deno.Conn

  constructor(connection: Deno.Conn) { this.connection = connection }

  private async fill(): Promise<boolean> {
    const chunk = new Uint8Array(16_384)
    const count = await this.connection.read(chunk)
    if (count === null) return false
    this.pending = appendBytes(this.pending, chunk.subarray(0, count))
    return true
  }

  async line(maxBytes: number): Promise<string> {
    while (true) {
      for (let index = 0; index + 1 < this.pending.length; index++) {
        if (this.pending[index] === 13 && this.pending[index + 1] === 10) {
          if (index > maxBytes) throw new Error('Invalid preview response line')
          const line = new TextDecoder().decode(this.pending.subarray(0, index))
          this.pending = this.pending.subarray(index + 2)
          return line
        }
      }
      if (this.pending.length > maxBytes || !await this.fill()) throw new Error('Invalid preview response line')
    }
  }

  async take(maxBytes: number): Promise<Uint8Array | null> {
    if (!this.pending.length && !await this.fill()) return null
    const size = Math.min(maxBytes, this.pending.length)
    const result = this.pending.slice(0, size)
    this.pending = this.pending.subarray(size)
    return result
  }

  async exact(size: number): Promise<Uint8Array> {
    let result = new Uint8Array(0)
    while (result.length < size) {
      const part = await this.take(size - result.length)
      if (!part) throw new Error('Truncated preview response')
      result = appendBytes(result, part)
    }
    return result
  }
}

async function readPreviewBody(reader: SocketReader, headers: Headers, maxBytes: number, headOnly: boolean): Promise<Uint8Array> {
  const lengthHeader = headers.get('content-length')
  const length = lengthHeader === null ? null : Number(lengthHeader)
  if (length !== null && (!Number.isSafeInteger(length) || length < 0)) throw new Error('Invalid preview response length')
  const transferEncoding = headers.get('transfer-encoding')?.toLowerCase()
  if (transferEncoding && transferEncoding !== 'chunked') throw new Error('Unsupported preview transfer encoding')
  if (transferEncoding && length !== null) throw new Error('Ambiguous preview response length')
  if (!headOnly && length !== null && length > maxBytes) throw new Error('Preview is too large')

  const parts: Uint8Array[] = []
  let size = 0
  let headText = ''
  const decoder = new TextDecoder()
  const combined = (): Uint8Array => {
    const body = new Uint8Array(size)
    let offset = 0
    for (const part of parts) { body.set(part, offset); offset += part.length }
    return body
  }
  const add = (part: Uint8Array): boolean => {
    size += part.length
    if (size > maxBytes) throw new Error('Preview is too large')
    parts.push(part)
    if (headOnly) {
      headText += decoder.decode(part, { stream: true })
      return /<\/head\s*>|<body\b/i.test(headText)
    }
    return false
  }

  if (transferEncoding === 'chunked') {
    while (true) {
      const line = await reader.line(8192)
      const match = /^([0-9a-f]+)(?:;.*)?$/i.exec(line)
      if (!match) throw new Error('Invalid preview chunk size')
      const chunkSize = Number.parseInt(match[1], 16)
      if (!Number.isSafeInteger(chunkSize)) throw new Error('Invalid preview chunk size')
      if (chunkSize === 0) {
        let trailerBytes = 0
        while (true) {
          const trailer = await reader.line(8192)
          trailerBytes += trailer.length + 2
          if (trailerBytes > 32_768) throw new Error('Preview trailers are too large')
          if (!trailer) break
        }
        break
      }
      let remaining = chunkSize
      while (remaining) {
        const part = await reader.take(Math.min(remaining, 16_384))
        if (!part) throw new Error('Truncated preview chunk')
        remaining -= part.length
        if (add(part)) return combined()
      }
      const marker = await reader.exact(2)
      if (marker[0] !== 13 || marker[1] !== 10) throw new Error('Invalid preview chunk boundary')
    }
  } else {
    let remaining = length
    while (remaining === null || remaining > 0) {
      const part = await reader.take(Math.min(remaining ?? 16_384, 16_384))
      if (!part) {
        if (remaining !== null) throw new Error('Truncated preview response')
        break
      }
      if (remaining !== null) remaining -= part.length
      if (add(part)) break
    }
  }
  return combined()
}

export async function pinnedRequest(url: URL, address: string, signal: AbortSignal): Promise<Response> {
  if (signal.aborted) throw new Error('Preview request timed out')
  const opening = Deno.connect({ hostname: address, port: url.protocol === 'https:' ? 443 : 80 })
  opening.then((opened) => { if (signal.aborted) opened.close() }).catch(() => {})
  let abortOpen: (() => void) | undefined
  const expired = new Promise<never>((_resolve, reject) => {
    abortOpen = () => reject(new Error('Preview request timed out'))
    signal.addEventListener('abort', abortOpen, { once: true })
  })
  let connection: Deno.Conn
  try { connection = await Promise.race([opening, expired]) }
  finally { if (abortOpen) signal.removeEventListener('abort', abortOpen) }
  const abort = () => { try { connection.close() } catch { /* already closed */ } }
  signal.addEventListener('abort', abort, { once: true })
  try {
    if (signal.aborted) throw new Error('Preview request timed out')
    if (url.protocol === 'https:') connection = await Deno.startTls(connection as Deno.TcpConn, { hostname: url.hostname })
    const request = new TextEncoder().encode(
      `GET ${url.pathname}${url.search} HTTP/1.1\r\nHost: ${url.host}\r\n` +
      'Accept: text/html,image/gif,image/webp,image/png,image/jpeg,*/*;q=0.8\r\n' +
      'Accept-Encoding: identity\r\nUser-Agent: FlukewheelLinkPreview/1.0\r\nConnection: close\r\n\r\n',
    )
    for (let offset = 0; offset < request.length;) offset += await connection.write(request.subarray(offset))
    const reader = new SocketReader(connection)
    const statusLine = await reader.line(8192)
    const statusMatch = /^HTTP\/1\.[01] (\d{3})(?: |$)/.exec(statusLine)
    if (!statusMatch) throw new Error('Invalid preview response status')
    const status = Number(statusMatch[1])
    const headers = new Headers()
    let headerBytes = statusLine.length
    while (true) {
      const line = await reader.line(8192)
      headerBytes += line.length + 2
      if (headerBytes > 32_768) throw new Error('Preview response headers are too large')
      if (!line) break
      const separator = line.indexOf(':')
      if (separator <= 0) throw new Error('Invalid preview response header')
      headers.append(line.slice(0, separator), line.slice(separator + 1).trim())
    }
    const encoding = headers.get('content-encoding')?.toLowerCase()
    if (encoding && encoding !== 'identity') throw new Error('Compressed preview response unsupported')
    const noBody = status < 200 || status === 204 || status === 205 || status === 304 || [301, 302, 303, 307, 308].includes(status)
    const isHtml = headers.get('content-type')?.toLowerCase().includes('text/html') ?? false
    const body = noBody ? null : await readPreviewBody(reader, headers, isHtml ? maxHtmlBytes : maxImageBytes, isHtml)
    headers.delete('content-length')
    headers.delete('transfer-encoding')
    return new Response(body, { status, headers })
  } finally {
    signal.removeEventListener('abort', abort)
    try { connection.close() } catch { /* already closed */ }
  }
}

async function safeFetch(raw: string, signal: AbortSignal, resolveDns: ResolveDns): Promise<{ response: Response; url: URL }> {
  let next = raw
  for (let redirects = 0; redirects <= 3; redirects++) {
    const { url, address } = await safeUrl(next, resolveDns)
    const response = await pinnedRequest(url, address, signal)
    if (![301, 302, 303, 307, 308].includes(response.status)) return { response, url }
    const location = response.headers.get('location')
    await response.body?.cancel()
    if (!location) throw new Error('Preview redirect has no destination')
    next = new URL(location, url).href
  }
  throw new Error('Too many preview redirects')
}

async function boundedBody(response: Response, max: number): Promise<Uint8Array> {
  const length = Number(response.headers.get('content-length'))
  if (length > max || !response.body) throw new Error('Preview is too large')
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) { await reader.cancel(); throw new Error('Preview is too large') }
    chunks.push(value)
  }
  const body = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength }
  return body
}

async function htmlHead(response: Response): Promise<string> {
  if (!response.body) throw new Error('Empty preview page')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let html = ''
  let bytes = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) return html + decoder.decode()
    bytes += value.byteLength
    if (bytes > maxHtmlBytes) { await reader.cancel(); throw new Error('Preview page head is too large') }
    html += decoder.decode(value, { stream: true })
    if (/<\/head\s*>|<body\b/i.test(html)) { await reader.cancel(); return html }
  }
}

function decodeEntities(value: string): string {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#(\d+)|#x([0-9a-f]+));/gi, (entity, decimal, hex) => {
    if (decimal || hex) {
      const point = Number.parseInt(decimal || hex, hex ? 16 : 10)
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity
    }
    return ({ '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' } as Record<string, string>)[entity.toLowerCase()] ?? entity
  })
}

export function previewImageFromHtml(html: string, pageUrl: string): string | null {
  const head = html.split(/<\/head\s*>|<body\b/i, 1)[0]
  const candidates: Record<string, string> = {}
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const attributes: Record<string, string> = {}
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attributes[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '')
    }
    const key = (attributes.property ?? attributes.name ?? '').toLowerCase()
    if (key && attributes.content && !(key in candidates)) candidates[key] = attributes.content
  }
  const candidate = candidates['og:image:secure_url'] ?? candidates['og:image']
    ?? candidates['twitter:image'] ?? candidates['twitter:image:src']
  if (!candidate) return null
  try { return new URL(candidate, pageUrl).href } catch { return null }
}

export function imageType(bytes: Uint8Array): { mime: string; extension: string } | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: 'image/jpeg', extension: 'jpg' }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { mime: 'image/png', extension: 'png' }
  if (new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP') return { mime: 'image/webp', extension: 'webp' }
  const gifHeader = new TextDecoder().decode(bytes.slice(0, 6))
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') return { mime: 'image/gif', extension: 'gif' }
  return null
}

export async function fetchLinkPreview(
  rawUrl: string,
  resolveDns: ResolveDns = (hostname, recordType) => Deno.resolveDns(hostname, recordType),
): Promise<{ bytes: Uint8Array; mime: string; extension: string } | null> {
  const signal = AbortSignal.timeout(12_000)
  const { response: page, url: pageUrl } = await safeFetch(rawUrl, signal, resolveDns)
  if (!page.ok || !page.headers.get('content-type')?.toLowerCase().includes('text/html')) return null
  const html = await htmlHead(page)
  const imageUrl = previewImageFromHtml(html, pageUrl.href)
  if (!imageUrl) return null
  const { response: image } = await safeFetch(imageUrl, signal, resolveDns)
  if (!image.ok) return null
  const bytes = await boundedBody(image, maxImageBytes)
  const type = imageType(bytes)
  return type ? { bytes, ...type } : null
}
