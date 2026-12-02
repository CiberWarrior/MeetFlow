export type EmailRow = { label: string; value: string }

export type EmailSection = { title: string; rows: EmailRow[] }

export type EmailAction = { href: string; label: string }

export type ReceiptEmailInput = {
  eyebrow: string
  title: string
  greeting: string
  intro: string
  referenceLabel?: string
  reference?: string | null
  sections: EmailSection[]
  amount?: { value: string; caption: string } | null
  actions?: EmailAction[]
  footer: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function emailFieldLabel(
  key: string,
  fields: Array<{ name: string; label?: string }>
): string {
  const label = fields.find((field) => field.name === key)?.label?.trim()
  if (label) return label
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function rowHtml(row: EmailRow): string {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #f0eeea;color:#78716c;font-size:13px;line-height:1.4;vertical-align:top;">${escapeHtml(row.label)}</td>
    <td style="padding:10px 0 10px 16px;border-bottom:1px solid #f0eeea;color:#1c1917;font-size:14px;line-height:1.4;text-align:right;font-weight:600;vertical-align:top;">${escapeHtml(row.value)}</td>
  </tr>`
}

function sectionHtml(section: EmailSection): string {
  const rows = section.rows.filter((row) => row.value.trim() !== '')
  if (rows.length === 0) return ''
  return `<p style="margin:26px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#a8a29e;">${escapeHtml(section.title)}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows.map(rowHtml).join('')}</table>`
}

function buttonHtml(action: EmailAction, primary: boolean): string {
  const background = primary ? '#1c1917' : '#ffffff'
  const color = primary ? '#ffffff' : '#1c1917'
  const border = primary ? '#1c1917' : '#d6d3d1'
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;">
    <tr><td align="center" bgcolor="${background}" style="border:1px solid ${border};border-radius:999px;">
      <a href="${escapeHtml(action.href)}" style="display:block;padding:12px 18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:600;color:${color};text-decoration:none;">${escapeHtml(action.label)}</a>
    </td></tr>
  </table>`
}

/** Paper receipt used for the participant confirmation and the organizer notice. */
export function buildReceiptEmail(input: ReceiptEmailInput): string {
  const sections = input.sections.map(sectionHtml).join('')
  const reference = input.reference?.trim()
    ? `<p style="margin:18px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;color:#78716c;">${escapeHtml(input.referenceLabel || 'Reference')} <strong style="color:#1c1917;">${escapeHtml(input.reference.trim())}</strong></p>`
    : ''
  const amount = input.amount
    ? `<p style="margin:28px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:36px;line-height:1;color:#1c1917;">${escapeHtml(input.amount.value)}</p>
      <p style="margin:6px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;color:#78716c;">${escapeHtml(input.amount.caption)}</p>`
    : ''
  const actions = (input.actions || [])
    .map((action, index) => buttonHtml(action, index === 0))
    .join('')

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4ef;">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;">
      <tr><td style="height:4px;background:#db7d3d;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td style="padding:28px 28px 0;">
        <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#a8a29e;">${escapeHtml(input.eyebrow)}</p>
        <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.15;font-weight:normal;color:#1c1917;">${escapeHtml(input.title)}</h1>
        ${reference}
      </td></tr>
      <tr><td style="padding:18px 28px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.6;color:#44403c;">
        <p style="margin:0;">${escapeHtml(input.greeting)}</p>
        <p style="margin:8px 0 0;">${escapeHtml(input.intro)}</p>
        ${sections}
        ${amount}
        ${actions}
      </td></tr>
      <tr><td style="padding:28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;line-height:1.5;color:#a8a29e;">
        ${escapeHtml(input.footer)}
      </td></tr>
    </table>
  </td></tr>
</table>`
}

export function wrapEmailDocument(fragment: string, title: string): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f4ef;">
    ${fragment}
  </body>
</html>`
}
