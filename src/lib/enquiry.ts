/** Contact form topics: `label` on the site, `admin` in the inbox. */
export const ENQUIRY_TYPES = [
  { value: 'print', label: 'A print', admin: 'Print' },
  { value: 'original', label: 'An original', admin: 'Original' },
  { value: 'merch', label: 'Merch', admin: 'Merch' },
  { value: 'commission', label: 'A commission', admin: 'Commission' },
  { value: 'met', label: 'We met at…', admin: 'We met' },
  { value: 'general', label: 'Something else', admin: 'General' },
] as const

export type EnquiryType = (typeof ENQUIRY_TYPES)[number]['value']

export const isEnquiryType = (v: unknown): v is EnquiryType => ENQUIRY_TYPES.some((t) => t.value === v)
