// utils/string.ts
// Pure string helpers. No Playwright dependency.

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function randomString(len: number): string {
  if (len <= 0) return '';
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

export function randomEmail(domain: string = 'example.com'): string {
  return `qa.${randomString(8)}@${domain}`;
}

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
