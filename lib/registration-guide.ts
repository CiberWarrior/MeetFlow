export const REGISTRATION_GUIDE_STEPS = [
  'welcome',
  'fees',
  'participants',
  'payer',
  'payment',
  'stay',
] as const

export type RegistrationGuideStep = (typeof REGISTRATION_GUIDE_STEPS)[number]

export function registrationGuideSteps(options: {
  enabled: boolean
  hasFees: boolean
  paymentEnabled: boolean
  hasPublishedHotels: boolean
}): RegistrationGuideStep[] {
  if (!options.enabled) return []
  const steps: RegistrationGuideStep[] = ['welcome']
  if (options.hasFees) steps.push('fees')
  steps.push('participants')
  if (options.paymentEnabled) steps.push('payer', 'payment')
  if (options.hasPublishedHotels) steps.push('stay')
  return steps
}
