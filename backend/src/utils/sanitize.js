import xss, { FilterXSS } from 'xss';

const ALLOWED_SCHEMES = /^(https?:|mailto:|\/)/i;

const richTextFilter = new FilterXSS({
  whiteList: {
    p: [],
    br: [],
    strong: [],
    b: [],
    em: [],
    i: [],
    u: [],
    s: [],
    h1: [],
    h2: [],
    h3: [],
    h4: [],
    ul: [],
    ol: [],
    li: [],
    blockquote: [],
    pre: [],
    code: ['class'],
    a: ['href', 'target', 'rel'],
    hr: [],
    img: ['src', 'alt', 'title'],
    span: ['class'],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
  safeAttrValue(tag, name, value) {
    if ((name === 'href' || name === 'src') && !ALLOWED_SCHEMES.test(value.trim())) {
      return '';
    }
    return xss.safeAttrValue(tag, name, value);
  },
  onTagAttr(tag, name, value) {
    if (tag === 'a' && name === 'target') {
      return value === '_blank' ? 'target="_blank" rel="noopener noreferrer"' : '';
    }
    if (tag === 'a' && name === 'rel') {
      return 'rel="noopener noreferrer"';
    }
    return undefined;
  },
});

const plainTextFilter = new FilterXSS({
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
});

export function sanitizeRichText(html = '') {
  return richTextFilter.process(String(html));
}

export function sanitizePlainText(input = '') {
  const stripped = plainTextFilter.process(String(input));
  return stripped
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .trim();
}
