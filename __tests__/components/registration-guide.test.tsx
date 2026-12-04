import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import RegistrationGuide from '@/components/registration/RegistrationGuide'
import en from '@/messages/en.json'
import hr from '@/messages/hr.json'

const mockCopy: { current: Record<string, string> } = {
  current: en.registrationGuide,
}

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, string | number>) => {
    const template = mockCopy.current[key]
    if (typeof template !== 'string') throw new Error(`Missing translation: ${key}`)
    if (!values) return template
    return template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''))
  },
}))

describe('registration guide', () => {
  beforeEach(() => {
    sessionStorage.clear()
    mockCopy.current = en.registrationGuide
  })

  it('uses the same keys in English and Croatian', () => {
    expect(Object.keys(hr.registrationGuide).sort()).toEqual(Object.keys(en.registrationGuide).sort())
  })

  it('outlines the fee choices when the guide reaches that step', async () => {
    render(
      <div>
        <section data-registration-guide="fees">Fees</section>
        <RegistrationGuide storageKey="ist-2027" />
      </div>
    )

    await screen.findByRole('dialog')
    const fees = document.querySelector('[data-registration-guide="fees"]')
    expect(fees).not.toHaveAttribute('data-registration-guide-active')

    fireEvent.click(screen.getByRole('button', { name: en.registrationGuide.next }))

    await waitFor(() => {
      expect(fees).toHaveAttribute('data-registration-guide-active', 'true')
    })
  })

  it('opens on the welcome step and walks forward', async () => {
    render(<RegistrationGuide storageKey="ist-2027" />)

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: en.registrationGuide.welcomeTitle })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: en.registrationGuide.next }))

    expect(screen.getByRole('heading', { name: en.registrationGuide.feesTitle })).toBeInTheDocument()
    expect(screen.getByText(en.registrationGuide.feesBody)).toBeInTheDocument()
  })

  it('stays closed for the rest of the tab after it is dismissed', async () => {
    const view = render(<RegistrationGuide storageKey="ist-2027" />)

    await screen.findByRole('dialog')
    const [closeGuide] = screen.getAllByRole('button', { name: en.registrationGuide.close })
    fireEvent.click(closeGuide)

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(sessionStorage.getItem('meetflow-registration-guide:ist-2027')).toBe('closed')

    view.unmount()
    render(<RegistrationGuide storageKey="ist-2027" />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: en.registrationGuide.open }))
    expect(screen.getByRole('heading', { name: en.registrationGuide.welcomeTitle })).toBeInTheDocument()
  })
})
