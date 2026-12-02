import { buildReceiptEmail, emailFieldLabel } from '@/lib/registration-email-html'

describe('registration email receipt', () => {
  it('uses the field label and keeps the payable amount readable', () => {
    const html = buildReceiptEmail({
      eyebrow: 'IST 2027',
      title: 'Registration confirmed',
      greeting: 'Dear Renata Horvat,',
      intro: 'Thank you for registering.',
      referenceLabel: 'Registration',
      reference: 'IST2027-003',
      sections: [
        {
          title: 'Participant',
          rows: [
            {
              label: emailFieldLabel('first_name', [
                { name: 'first_name', label: 'First Name' },
              ]),
              value: 'Renata',
            },
          ],
        },
      ],
      amount: { value: '500.00 EUR', caption: 'Amount: 500.00 EUR' },
      actions: [{ href: 'https://example.com/proforma', label: 'Download proforma invoice (PDF)' }],
      footer: 'If you have any questions, reply to this email.',
    })

    expect(html).toContain('First Name')
    expect(html).toContain('IST2027-003')
    expect(html).toContain('Amount: 500.00 EUR')
    expect(html).toContain('Download proforma invoice (PDF)')
    expect(html).not.toContain('first_name')
  })

  it('escapes values that a participant typed', () => {
    const html = buildReceiptEmail({
      eyebrow: 'IST 2027',
      title: 'Registration confirmed',
      greeting: 'Dear Ada,',
      intro: 'Thank you.',
      sections: [
        { title: 'Notes', rows: [{ label: 'Note', value: '<script>' }] },
      ],
      footer: 'Questions',
    })

    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
  })
})
