export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export async function generateUniqueSlug(baseText, existsFn, fallback = 'item') {
  const base = slugify(baseText) || fallback;
  let candidate = base;
  let counter = 2;

  while (await existsFn(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
}
