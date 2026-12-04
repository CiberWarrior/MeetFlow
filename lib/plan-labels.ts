const PLAN_NAME_BY_KEY = {
  hr: {
    basic: 'Početni',
    professional: 'Prošireni',
    enterprise: 'Prilagođeni',
  },
  en: {
    basic: 'Starter',
    professional: 'Expanded',
    enterprise: 'Tailored',
  },
} as const

type SupportedLocale = keyof typeof PLAN_NAME_BY_KEY
type PlanKey = keyof (typeof PLAN_NAME_BY_KEY)['en']

const PLAN_DESCRIPTION_BY_KEY = {
  hr: {
    basic:
      'Za jednu konferenciju s javnom stranicom, prijavom i osnovnim admin tokom.',
    professional:
      'Za konferencije koje trebaju sažetke, smještaj ili složeniji registracijski tok.',
    enterprise:
      'Za veće ili specifične projekte koji traže dogovoreni opseg i prilagodbu procesa.',
  },
  en: {
    basic:
      'For one conference with a public website, registration flow, and core admin workflow.',
    professional:
      'For conferences that need abstracts, accommodation, or a more structured registration flow.',
    enterprise:
      'For larger or more specific projects that need an agreed scope and process customization.',
  },
} as const

const PLAN_FEATURES_BY_KEY = {
  hr: {
    basic: [
      'Jedna konferencija i javna stranica',
      'Prijava bez korisničkog računa',
      'Kotizacije i bankovni transfer',
      'E-mail potvrde, izvoz prijava i dijeljenje stranice',
    ],
    professional: [
      'Sve iz Početnog paketa',
      'Sažeci i upload dokumenata kad su u opsegu',
      'Smještaj, dodaci i više sudionika kad su u opsegu',
      'Program i QR check-in kad su u opsegu',
    ],
    enterprise: [
      'Dogovoreni opseg i više konferencija',
      'Ovlasti i organizacijski tok po dogovoru',
      'Prilagodba stranica i procesa',
      'Dodatna podrška CreativeStara po dogovoru',
    ],
  },
  en: {
    basic: [
      'One conference and public website',
      'Registration without participant accounts',
      'Fees and bank transfer workflow',
      'Email confirmations, exports, and page sharing',
    ],
    professional: [
      'Everything in Starter',
      'Abstracts and document uploads when in scope',
      'Accommodation, addons, and multiple participants when in scope',
      'Program and QR check-in when in scope',
    ],
    enterprise: [
      'Agreed scope and multiple conferences',
      'Permissions and organizer workflow by agreement',
      'Page and process customization',
      'Additional CreativeStar support by agreement',
    ],
  },
} as const

function normalizePlanKey(value: string | null | undefined): PlanKey | null {
  const normalized = value?.trim().toLowerCase()
  if (!normalized) return null

  if (normalized === 'basic') return 'basic'
  if (normalized === 'professional') return 'professional'
  if (normalized === 'enterprise') return 'enterprise'

  return null
}

export function getPlanDisplayName(
  locale: string,
  options: { slug?: string | null; name?: string | null }
) {
  const localeKey: SupportedLocale = locale === 'hr' ? 'hr' : 'en'
  const key =
    normalizePlanKey(options.slug) ?? normalizePlanKey(options.name) ?? null

  if (!key) return options.name || ''

  return PLAN_NAME_BY_KEY[localeKey][key]
}

export function getPlanDisplayDescription(
  locale: string,
  options: { slug?: string | null; name?: string | null; description?: string | null }
) {
  const localeKey: SupportedLocale = locale === 'hr' ? 'hr' : 'en'
  const key =
    normalizePlanKey(options.slug) ?? normalizePlanKey(options.name) ?? null

  if (!key) return options.description || ''

  return PLAN_DESCRIPTION_BY_KEY[localeKey][key]
}

export function getPlanDisplayFeatures(
  locale: string,
  options: { slug?: string | null; name?: string | null; features?: string[] | null }
): string[] {
  const localeKey: SupportedLocale = locale === 'hr' ? 'hr' : 'en'
  const key =
    normalizePlanKey(options.slug) ?? normalizePlanKey(options.name) ?? null

  if (!key) return options.features ? [...options.features] : []

  return [...PLAN_FEATURES_BY_KEY[localeKey][key]]
}
