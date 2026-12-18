import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'

interface Props {
  disabled?: boolean
  onComplete: (code: string) => void
  onEdit?: () => void
}

const emptyDigits = () => Array<string>(6).fill('')

export function MfaCodeInput({ disabled = false, onComplete, onEdit }: Props) {
  const [digits, setDigits] = useState(emptyDigits)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (!disabled) inputs.current[0]?.focus()
  }, [disabled])

  function update(index: number, raw: string) {
    const entered = raw.replace(/\D/g, '')
    const next = [...digits]
    if (!entered) next[index] = ''
    else {
      const start = entered.length === 6 ? 0 : index
      for (let offset = 0; offset < entered.length && start + offset < 6; offset += 1) next[start + offset] = entered[offset]
      inputs.current[Math.min(start + entered.length, 5)]?.focus()
      inputs.current[Math.min(start + entered.length, 5)]?.select()
    }
    setDigits(next)
    onEdit?.()
    if (next.every(Boolean)) onComplete(next.join(''))
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === 'Backspace') {
      event.preventDefault()
      const target = digits[index] ? index : Math.max(0, index - 1)
      update(target, '')
      inputs.current[target]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      inputs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault()
      inputs.current[index + 1]?.focus()
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault()
    update(index, event.clipboardData.getData('text'))
  }

  return <fieldset className="mfa-code" disabled={disabled}>
    <legend>Authenticator code</legend>
    <div className="mfa-code__digits">
      {digits.map((digit, index) => <input
        aria-label={`Digit ${index + 1} of 6`}
        autoComplete={index === 0 ? 'one-time-code' : 'off'}
        className="mfa-code__digit"
        inputMode="numeric"
        key={index}
        onChange={(event) => update(index, event.target.value)}
        onFocus={(event) => event.target.select()}
        onKeyDown={(event) => onKeyDown(event, index)}
        onPaste={(event) => onPaste(event, index)}
        pattern="[0-9]*"
        ref={(element) => { inputs.current[index] = element }}
        type="text"
        value={digit}
      />)}
    </div>
  </fieldset>
}
