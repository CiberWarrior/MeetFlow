export interface ConferenceAbstractGrant {
  conferenceId: string
  canManageAbstracts: boolean
}

/**
 * Abstract access is chosen per conference. When the form does not send a
 * per-conference choice, every selected conference keeps the previous shared flag.
 */
export function resolveConferenceAbstractGrants(
  conferenceIds: unknown,
  access: unknown,
  fallback: boolean
): ConferenceAbstractGrant[] {
  if (!Array.isArray(conferenceIds)) return []

  const chosen = new Map<string, boolean>()
  if (Array.isArray(access)) {
    for (const row of access) {
      if (!row || typeof row !== 'object') continue
      const conferenceId = (row as { conference_id?: unknown }).conference_id
      if (typeof conferenceId !== 'string' || !conferenceId) continue
      chosen.set(
        conferenceId,
        (row as { can_manage_abstracts?: unknown }).can_manage_abstracts === true
      )
    }
  }

  const grants: ConferenceAbstractGrant[] = []
  const seen = new Set<string>()
  for (const conferenceId of conferenceIds) {
    if (typeof conferenceId !== 'string' || !conferenceId || seen.has(conferenceId)) continue
    seen.add(conferenceId)
    grants.push({
      conferenceId,
      canManageAbstracts: chosen.has(conferenceId)
        ? chosen.get(conferenceId) === true
        : fallback,
    })
  }
  return grants
}
