import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react'

export type VerificationState = { kind: 'checking' | 'success' | 'error'; message: string } | null

export function MfaVerificationStatus({ state }: { state: VerificationState }) {
  if (!state) return null
  return <p className={`mfa-verification mfa-verification--${state.kind}`} role={state.kind === 'error' ? 'alert' : 'status'}>
    {state.kind === 'checking' ? <LoaderCircle aria-hidden="true" className="mfa-verification__spinner" />
      : state.kind === 'success' ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
    <span>{state.message}</span>
  </p>
}
