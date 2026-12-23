export const CONTACT_EMAIL = 'weddinggamma@gmail.com';

export function wrapIndex(index, length) {
  return length > 0 ? ((index % length) + length) % length : 0;
}

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function buildInquiry(values) {
  const clean = (key) => String(values[key] ?? '').trim();
  const names = clean('names');
  const subject = `Wedding inquiry — ${names.replace(/[\r\n]+/g, ' ') || 'Our celebration'}`;
  const body = [
    'Hello Shomil & WEDDINGGAMA,',
    '',
    'We would love to talk about photographing our celebration.',
    '',
    `Our names: ${names || 'Not provided'}`,
    `Email: ${clean('email') || 'Not provided'}`,
    `Wedding date: ${clean('date') || 'Still finding the perfect date'}`,
    `Location: ${clean('location') || 'To be decided'}`,
    '',
    'A little about our plans:',
    clean('message') || 'Let’s talk through the details together.',
    '',
    'Sent with love from the WEDDINGGAMA website.',
  ].join('\r\n');

  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
