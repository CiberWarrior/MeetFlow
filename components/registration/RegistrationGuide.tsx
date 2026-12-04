'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  REGISTRATION_GUIDE_STEPS,
  type RegistrationGuideStep,
} from '@/lib/registration-guide'

const STEP_TARGETS: Record<RegistrationGuideStep, string> = {
  welcome: 'intro',
  fees: 'fees',
  participants: 'participants',
  payer: 'payer',
  payment: 'payment',
  stay: 'stay',
}

function storageId(key: string) {
  return `meetflow-registration-guide:${key}`
}

function pickTarget(name: string): HTMLElement | null {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(`[data-registration-guide="${name}"]`)
  )
  if (nodes.length === 0) return null
  return nodes.reduce((best, el) =>
    el.getBoundingClientRect().height >= best.getBoundingClientRect().height ? el : best
  )
}

export default function RegistrationGuide({
  storageKey,
  steps = REGISTRATION_GUIDE_STEPS,
}: {
  storageKey: string
  steps?: readonly RegistrationGuideStep[]
}) {
  const t = useTranslations('registrationGuide')
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const id = storageId(storageKey)
  const stepId = steps[step]
  const lastStep = steps.length > 0 && step === steps.length - 1

  const close = useCallback(() => {
    setOpen(false)
    try {
      sessionStorage.setItem(id, 'closed')
    } catch {
      // Private browsing can block storage. Closing still hides the guide.
    }
  }, [id])

  useEffect(() => {
    try {
      if (sessionStorage.getItem(id) !== 'closed') setOpen(true)
    } catch {
      setOpen(true)
    }
  }, [id])

  useEffect(() => {
    if (!open) return
    dialogRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  useEffect(() => {
    if (!open) return
    const name = stepId ? STEP_TARGETS[stepId] : null
    let active: HTMLElement | null = null

    const apply = () => {
      const next = name ? pickTarget(name) : null
      if (next === active) return
      if (active) active.removeAttribute('data-registration-guide-active')
      active = next
      if (!next) return
      next.setAttribute('data-registration-guide-active', 'true')
      next.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
    }

    apply()
    const observer = new MutationObserver(apply)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      if (active) active.removeAttribute('data-registration-guide-active')
    }
  }, [open, step, stepId])

  function reopen() {
    setStep(0)
    setOpen(true)
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={reopen}
          className="fixed bottom-4 right-4 z-40 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-blue-700"
        >
          {t('open')}
        </button>
      )}

      {open && stepId && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="false"
            aria-labelledby="registration-guide-title"
            tabIndex={-1}
            className="pointer-events-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl outline-none ring-1 ring-slate-200"
          >
            <div className="mb-4 h-1 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{ width: `${((step + 1) / steps.length) * 100}%` }}
              />
            </div>
            <div className="mb-3 flex items-start justify-between gap-4">
              <p className="text-sm font-medium text-blue-700">
                {t('progress', { current: step + 1, total: steps.length })}
              </p>
              <button
                type="button"
                onClick={close}
                className="rounded-lg px-2 py-1 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                {t('close')}
              </button>
            </div>
            <h2 id="registration-guide-title" className="text-xl font-bold text-gray-900">
              {t(`${stepId}Title`)}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{t(`${stepId}Body`)}</p>
            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                disabled={step === 0}
                className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('back')}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (lastStep) close()
                  else setStep((current) => current + 1)
                }}
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {lastStep ? t('done') : t('next')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
