import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchLinkPreview, imageType, pinnedRequest, previewImageFromHtml, publicAddress, safeUrl } from '../supabase/functions/_shared/link-preview.ts'

test('prefers secure Open Graph image and resolves a relative URL', () => {
  const html = `<head><meta content="/ordinary.jpg" property="og:image"><meta property='og:image:secure_url' content='/images/cover.webp?x=1&amp;y=2'></head>`
  assert.equal(previewImageFromHtml(html, 'https://example.org/article'), 'https://example.org/images/cover.webp?x=1&y=2')
})

test('uses Twitter image when Open Graph is absent and ignores body tags', () => {
  assert.equal(previewImageFromHtml('<meta name="twitter:image" content="https://cdn.example.org/card.png"><body><meta property="og:image" content="bad">', 'https://example.org/'), 'https://cdn.example.org/card.png')
  assert.equal(previewImageFromHtml('<html><body><meta property="og:image" content="bad"></body></html>', 'https://example.org/'), null)
})

test('rejects private and reserved addresses', () => {
  for (const address of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '::1', 'fc00::1', '::ffff:127.0.0.1', '2001:db8::1', '2001:0::1', '2002:c0a8:101::1']) {
    assert.equal(publicAddress(address), false, address)
  }
  for (const address of ['8.8.8.8', '2606:4700:4700::1111']) assert.equal(publicAddress(address), true, address)
})

test('recognises a GIF advertised as a standard link preview', () => {
  assert.deepEqual(imageType(new TextEncoder().encode('GIF89a')), { mime: 'image/gif', extension: 'gif' })
})

test('preview address selection rejects a private DNS answer and fixes a public address', async () => {
  const selected = await safeUrl('https://preview.example.com/path', async (_host, type) => type === 'A' ? ['8.8.8.8'] : ['2606:4700:4700::1111'])
  assert.equal(selected.url.href, 'https://preview.example.com/path')
  assert.equal(selected.address, '8.8.8.8')
  await assert.rejects(
    safeUrl('https://preview.example.com/path', async (_host, type) => type === 'A' ? ['8.8.8.8', '127.0.0.1'] : []),
    /Non-public preview destination/,
  )
})

function fakeConnection(responseText) {
  const response = new TextEncoder().encode(responseText)
  let offset = 0
  return {
    writes: [],
    async read(buffer) {
      if (offset === response.length) return null
      const count = Math.min(buffer.length, 3, response.length - offset)
      buffer.set(response.subarray(offset, offset + count))
      offset += count
      return count
    },
    async write(bytes) { this.writes.push(new TextDecoder().decode(bytes)); return bytes.length },
    close() {},
  }
}

test('pinned preview transport keeps the checked IP and original TLS hostname across chunked data', async () => {
  const originalDeno = globalThis.Deno
  const connection = fakeConnection('HTTP/1.1 200 OK\r\nContent-Type: image/gif\r\nTransfer-Encoding: chunked\r\n\r\n6\r\nGIF89a\r\n0\r\n\r\n')
  globalThis.Deno = {
    connect: async ({ hostname, port }) => { assert.equal(hostname, '8.8.8.8'); assert.equal(port, 443); return connection },
    startTls: async (socket, { hostname }) => { assert.equal(socket, connection); assert.equal(hostname, 'preview.example.com'); return socket },
  }
  try {
    const response = await pinnedRequest(new URL('https://preview.example.com/image'), '8.8.8.8', AbortSignal.timeout(2000))
    assert.equal(await response.text(), 'GIF89a')
    assert.match(connection.writes.join(''), /Host: preview\.example\.com\r\n/)
  } finally { globalThis.Deno = originalDeno }
})

test('preview redirects reject a private DNS answer before another connection', async () => {
  const originalDeno = globalThis.Deno
  let connections = 0
  globalThis.Deno = {
    connect: async () => {
      connections += 1
      return fakeConnection('HTTP/1.1 302 Found\r\nLocation: https://private.example.com/image\r\n\r\n')
    },
    startTls: async (socket) => socket,
  }
  try {
    await assert.rejects(
      fetchLinkPreview('https://public.example.com/page', async (hostname, type) => type === 'AAAA' ? [] : [hostname === 'public.example.com' ? '8.8.8.8' : '127.0.0.1']),
      /Non-public preview destination/,
    )
    assert.equal(connections, 1)
  } finally { globalThis.Deno = originalDeno }
})
