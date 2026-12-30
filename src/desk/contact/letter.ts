/** A mailto link. Mail apps read line breaks as CR LF, and "&" or "?" in a text must not end it. */
export const mailLink = (to: string, subject: string, body: string) =>
  `mailto:${to}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(
    body.trim().replace(/\r?\n/g, '\r\n'),
  )}`
/** Outlook and Windows cut links near this length, and Vietnamese or Korean fill it quickly. */
export const tooLong = (link: string) => link.length > 2000
/** The [name] parts of a starter that nobody has filled in yet. */
export const blanks = (text: string) => (text.match(/\[[^\]\n]+\]/g) ?? []).length
