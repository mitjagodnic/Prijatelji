import type { ActionType, Person } from '../types';
import { firstName, normPhone } from './util';

const T: Record<ActionType | 'birthday' | 'gift', string> = {
  message: 'Hej {ime}! Kako si kaj? Kaj je novega pri tebi?',
  call: 'Hej {ime}! Imaš danes kakšno minuto za klic?',
  coffee: 'Hej {ime}! Imaš te dni čas za kavo?',
  drink: 'Hej {ime}! Kaj praviš na pijačo ta teden?',
  activity: 'Hej {ime}! Te mika kakšna aktivnost te dni? Sprehod, tek, kolo?',
  lunch: 'Hej {ime}! Imaš ta teden čas za kosilo?',
  dinner: 'Hej {ime}! Te povabim na večerjo? Kdaj ti paše?',
  home: 'Hej {ime}! Pridi k meni na druženje. Kdaj ti paše?',
  trip: 'Hej {ime}! Kaj praviš na skupen izlet ali par dni dopusta?',
  birthday: 'Vse najboljše za rojstni dan, {ime}! Naj bo leto pred tabo res dobro.',
  gift: 'Hej {ime}! Kaj si želiš za rojstni dan?',
};

export function messageFor(action: ActionType | 'birthday' | 'gift', p: Person): string {
  return T[action].replace('{ime}', firstName(p.name));
}

export interface ContactLinks {
  tel?: string;
  sms?: (body: string) => string;
  whatsapp?: (body: string) => string;
  instagram?: string;
  instagramDm?: string;
  email?: (body: string) => string;
}

export function contactLinks(p: Person): ContactLinks {
  const phone = p.phones[0];
  const links: ContactLinks = {};
  if (phone) {
    const intl = normPhone(phone);
    links.tel = `tel:+${intl}`;
    // "?&body=" deluje na iOS in Androidu
    links.sms = (b) => `sms:+${intl}?&body=${encodeURIComponent(b)}`;
    links.whatsapp = (b) => `https://wa.me/${intl}?text=${encodeURIComponent(b)}`;
  }
  if (p.instagram) {
    links.instagram = `https://instagram.com/${p.instagram}`;
    links.instagramDm = `https://ig.me/m/${p.instagram}`;
  }
  if (p.emails[0]) {
    const e = p.emails[0];
    links.email = (b) => `mailto:${e}?body=${encodeURIComponent(b)}`;
  }
  return links;
}
