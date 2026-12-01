import { unzipSync, strFromU8 } from 'fflate';

export interface IgAccount {
  username: string;
  follower: boolean;
  following: boolean;
  closeFriend: boolean;
}

type ListKind = 'followers' | 'following' | 'close';

interface IgEntry {
  title?: string;
  string_list_data?: { href?: string; value?: string; timestamp?: number }[];
}

function usernameOf(e: IgEntry): string | undefined {
  const sd = e.string_list_data?.[0];
  if (sd?.value) return sd.value.toLowerCase();
  if (e.title) return e.title.toLowerCase();
  const href = sd?.href;
  if (href) {
    const m = href.match(/instagram\.com\/(?:_u\/)?([A-Za-z0-9._]+)/);
    if (m) return m[1].toLowerCase();
  }
  return undefined;
}

function kindFromName(name: string): ListKind | null {
  const n = name.toLowerCase();
  if (/close_friends/.test(n)) return 'close';
  if (/followers(_\d+)?\.json$/.test(n)) return 'followers';
  if (/following\.json$/.test(n)) return 'following';
  return null;
}

function entriesOf(json: unknown): { kind: ListKind | null; entries: IgEntry[] } {
  if (Array.isArray(json)) return { kind: null, entries: json as IgEntry[] };
  if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    for (const [k, v] of Object.entries(obj)) {
      if (!Array.isArray(v)) continue;
      const kind: ListKind | null = /close_friends/.test(k)
        ? 'close'
        : /following/.test(k)
          ? 'following'
          : /followers/.test(k)
            ? 'followers'
            : null;
      return { kind, entries: v as IgEntry[] };
    }
  }
  return { kind: null, entries: [] };
}

export class IgImportError extends Error {}

/** Sprejme ZIP iz "Prenesi svoje informacije" ali posamezne JSON datoteke */
export async function parseInstagramFiles(files: File[]): Promise<IgAccount[]> {
  const docs: { name: string; text: string }[] = [];
  let sawHtml = false;
  for (const f of files) {
    if (/\.zip$/i.test(f.name) || f.type === 'application/zip') {
      const buf = new Uint8Array(await f.arrayBuffer());
      const unz = unzipSync(buf, {
        filter: (file) => {
          if (/\.html$/i.test(file.name) && /follow/i.test(file.name)) sawHtml = true;
          return /\.json$/i.test(file.name) && kindFromName(file.name) !== null;
        },
      });
      for (const [name, data] of Object.entries(unz)) docs.push({ name, text: strFromU8(data) });
    } else if (/\.json$/i.test(f.name)) {
      docs.push({ name: f.name, text: await f.text() });
    } else if (/\.html?$/i.test(f.name)) {
      sawHtml = true;
    }
  }
  if (!docs.length) {
    throw new IgImportError(
      sawHtml
        ? 'Izvoz je v formatu HTML. Na Instagramu ponovno zahtevaj izvoz in izberi format JSON.'
        : 'V datoteki ni seznamov sledilcev. Pri izvozu izberi "Followers and following" in format JSON.',
    );
  }
  return parseInstagramDocs(docs);
}

export function parseInstagramDocs(docs: { name: string; text: string }[]): IgAccount[] {
  const map = new Map<string, IgAccount>();
  const get = (u: string) => {
    let a = map.get(u);
    if (!a) {
      a = { username: u, follower: false, following: false, closeFriend: false };
      map.set(u, a);
    }
    return a;
  };
  for (const d of docs) {
    let json: unknown;
    try {
      json = JSON.parse(d.text);
    } catch {
      continue;
    }
    const { kind: k2, entries } = entriesOf(json);
    const kind = kindFromName(d.name) ?? k2;
    if (!kind) continue;
    for (const e of entries) {
      const u = usernameOf(e);
      if (!u) continue;
      const acc = get(u);
      if (kind === 'followers') acc.follower = true;
      if (kind === 'following') acc.following = true;
      if (kind === 'close') acc.closeFriend = true;
    }
  }
  return [...map.values()];
}
