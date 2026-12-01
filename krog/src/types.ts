export type ActionType =
  | 'message'
  | 'call'
  | 'coffee'
  | 'drink'
  | 'activity'
  | 'lunch'
  | 'dinner'
  | 'home'
  | 'trip';

export type LogType = ActionType | 'birthday';
export type Relation = 'partner' | 'family' | 'friend' | 'work' | 'mentor' | 'acquaintance';
export type Tier = 1 | 2 | 3 | 4 | 5;
export type Energy = 'charge' | 'neutral' | 'drain';
export type Direction = 'deepen' | 'keep' | 'reduce';
export type Status = 'new' | 'later' | 'active' | 'archived';
export type Source = 'contacts' | 'instagram' | 'manual';
export type LastContact = 'week' | 'month' | 'quarter' | 'year' | 'older' | 'never';
export type Distance = 'local' | 'near' | 'country' | 'abroad';
export type Initiative = 'me' | 'both' | 'them' | 'none';
export type BirthdayRule = 'none' | 'message' | 'call' | 'gift' | 'celebrate';
export type HelpRule = 'always' | 'mostly' | 'judgement' | 'no';

export interface Answers {
  relation: Relation;
  /** 1–5 */
  closeness: number;
  /** -2 … +2: kako se počutiš po druženju */
  energy: number;
  /** 0–2: bi jo poklical ob treh zjutraj */
  trust: number;
  initiative: Initiative;
  /** 0–2: navdihuje, pomaga rasti */
  growth: number;
  direction: Direction;
  lastContact: LastContact;
  distance: Distance;
  together: string[];
  /** Vprašanja z odgovorom "Ne vem" (vrednost je takrat privzeta) */
  unknown?: string[];
}

export interface LogEntry {
  id: string;
  /** ISO datum */
  date: string;
  type: LogType;
  rating?: -1 | 0 | 1;
  note?: string;
}

export interface Person {
  id: string;
  name: string;
  phones: string[];
  emails: string[];
  instagram?: string;
  ig?: { follower?: boolean; following?: boolean; closeFriend?: boolean };
  org?: string;
  sources: Source[];
  /** 'MM-DD' ali 'YYYY-MM-DD' */
  birthday?: string;
  status: Status;
  answers?: Answers;
  reviewedAt?: string;
  tierOverride?: Tier;
  notes?: string;
  log: LogEntry[];
  snoozedUntil?: string;
  createdAt: string;
}

export interface TierRule {
  name: string;
  blurb: string;
  /** Dunbarjevo število za ta krog (orientacija) */
  dunbar: number;
  /** Osnovni ritem stika v dneh */
  cadenceDays: number;
  /** Najvišja stopnja vložka 1–7 */
  maxLevel: number;
  birthday: BirthdayRule;
  help: HelpRule;
  time: string;
}

export interface Settings {
  rules: Record<Tier, TierRule>;
  dailyLimit: number;
  notifyHour: number;
  notificationsOn: boolean;
  dailyCalendarReminder: boolean;
}

export interface AppState {
  version: 1;
  people: Record<string, Person>;
  settings: Settings;
  demo?: boolean;
}
