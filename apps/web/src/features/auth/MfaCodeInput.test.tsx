import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { MfaCodeInput } from './MfaCodeInput'

test('moves across six digit boxes and submits on the final digit', async () => {
  const complete = vi.fn()
  render(<MfaCodeInput onComplete={complete} />)
  const digits = screen.getAllByRole('textbox')
  expect(digits).toHaveLength(6)
  await userEvent.click(digits[0])
  await userEvent.keyboard('12345')
  expect(digits[5]).toHaveFocus()
  expect(complete).not.toHaveBeenCalled()
  await userEvent.keyboard('6')
  expect(complete).toHaveBeenCalledExactlyOnceWith('123456')
})

test('accepts a pasted code and moves back when deleting', async () => {
  const complete = vi.fn()
  render(<MfaCodeInput onComplete={complete} />)
  const digits = screen.getAllByRole('textbox')
  fireEvent.paste(digits[0], { clipboardData: { getData: () => '12 34 56' } })
  expect(complete).toHaveBeenCalledExactlyOnceWith('123456')
  await userEvent.click(digits[5])
  await userEvent.keyboard('{Backspace}{Backspace}')
  expect(digits[4]).toHaveFocus()
  expect(digits[4]).toHaveValue('')
})
