export interface RawContact {
  name: string;
  phones: string[];
  emails: string[];
  birthday?: string;
  org?: string;
  instagram?: string;
}

function qpDecode(s: string, charset = 'utf-8'): string {
  const bytes: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '=' && /^[0-9A-Fa-f]{2}$/.test(s.slice(i + 1, i + 3))) {
      bytes.push(parseInt(s.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      // znaki izven ASCII (redko) zakodiramo kot UTF-8
      const enc = new TextEncoder().encode(c);
      bytes.push(...enc);
    }
  }
  try {
    return new TextDecoder(charset).decode(new Uint8Array(bytes));
  } catch {
    return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
  }
}

function unescapeValue(v: string): string {
  return v.replace(/\\([nN,;\\])/g, (_, c: string) => (c === 'n' || c === 'N' ? '\n' : c));
}

function splitUnescaped(v: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  for (let i = 0; i < v.length; i++) {
    if (v[i] === '\\' && i + 1 < v.length) {
      cur += v[i] + v[i + 1];
      i++;
    } else if (v[i] === sep) {
      out.push(cur);
      cur = '';
    } else cur += v[i];
  }
  out.push(cur);
  return out;
}

export function normalizeBirthday(v: string): string | undefined {
  const s = v.trim();
  let m = s.match(/^(\d{4})-?(\d{2})-?(\d{2})/);
  if (m) {
    // Apple uporablja leto 1604 za "brez leta"
    if (m[1] === '1604' || m[1] === '0000') return `${m[2]}-${m[3]}`;
    return `${m[1]}-${m[2]}-${m[3]}`;
  }
  m = s.match(/^--(\d{2})-?(\d{2})/);
  if (m) return `${m[1]}-${m[2]}`;
  return undefined;
}

function igFrom(v: string): string | undefined {
  const m = v.match(/instagram\.com\/(?:_u\/)?([A-Za-z0-9._]+)/i);
  if (m) return m[1].toLowerCase();
  const x = v.match(/x-apple:([A-Za-z0-9._]+)/i);
  return x ? x[1].toLowerCase() : undefined;
}

export function parseVCards(text: string): RawContact[] {
  const raw = text.replace(/\r\n?/g, '\n').split('\n');
  const lines: string[] = [];
  for (const l of raw) {
    const prev = lines[lines.length - 1];
    if (prev !== undefined && (l.startsWith(' ') || l.startsWith('\t'))) {
      lines[lines.length - 1] = prev + l.slice(1);
      continue;
    }
    if (prev !== undefined && prev.endsWith('=') && /ENCODING=QUOTED-PRINTABLE/i.test(prev.split(':')[0])) {
      lines[lines.length - 1] = prev.slice(0, -1) + l.trimStart();
      continue;
    }
    lines.push(l);
  }

  const out: RawContact[] = [];
  let cur: (RawContact & { n?: string }) | null = null;

  for (const line of lines) {
    const upper = line.toUpperCase();
    if (upper.startsWith('BEGIN:VCARD')) {
      cur = { name: '', phones: [], emails: [] };
      continue;
    }
    if (upper.startsWith('END:VCARD')) {
      if (cur) {
        if (!cur.name && cur.n) cur.name = cur.n;
        if (!cur.name && cur.org) cur.name = cur.org;
        if (!cur.name && cur.phones[0]) cur.name = cur.phones[0];
        if (!cur.name && cur.emails[0]) cur.name = cur.emails[0];
        cur.name = cur.name.trim();
        if (cur.name) {
          const { n: _n, ...rest } = cur;
          void _n;
          out.push(rest);
        }
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const head = line.slice(0, idx);
    let value = line.slice(idx + 1);
    const parts = head.split(';');
    const key = parts[0].replace(/^[^.]+\./, '').toUpperCase();
    if (key === 'PHOTO' || key === 'LOGO' || key === 'SOUND') continue;
    const params = parts.slice(1).join(';').toUpperCase();
    if (/ENCODING=QUOTED-PRINTABLE/.test(params)) {
      const cs = params.match(/CHARSET=([A-Z0-9-]+)/);
      value = qpDecode(value, cs ? cs[1].toLowerCase() : 'utf-8');
    }

    switch (key) {
      case 'FN':
        cur.name = unescapeValue(value).trim();
        break;
      case 'N': {
        const [last = '', first = '', middle = ''] = splitUnescaped(value, ';').map(unescapeValue);
        cur.n = [first, middle, last].filter((x) => x.trim()).join(' ').trim();
        break;
      }
      case 'TEL': {
        const t = value.replace(/^tel:/i, '').trim();
        if (t && !cur.phones.includes(t)) cur.phones.push(t);
        break;
      }
      case 'EMAIL': {
        const e = value.trim().toLowerCase();
        if (e && !cur.emails.includes(e)) cur.emails.push(e);
        break;
      }
      case 'BDAY': {
        const b = normalizeBirthday(value);
        if (b) cur.birthday = b;
        break;
      }
      case 'ORG':
        cur.org = unescapeValue(splitUnescaped(value, ';')[0] ?? '').trim() || undefined;
        break;
      case 'X-SOCIALPROFILE':
      case 'URL':
      case 'IMPP': {
        if (/instagram/i.test(line)) {
          const ig = igFrom(value) ?? (/TYPE=INSTAGRAM/.test(params) ? value.trim().replace(/^@/, '').toLowerCase() : undefined);
          if (ig) cur.instagram = ig;
        }
        break;
      }
    }
  }
  return out;
}
