import {AppLanguage, NoteGroup, NoteItem} from '../types';
import {INITIAL_GROUPS, INITIAL_NOTES} from '../data/seedData';

const KEYS = {
  NOTES: 'mulla_smael_notes_v1',
  GROUPS: 'mulla_smael_groups_v1',
  WELCOMED: 'mulla_smael_welcomed_v1',
  THEME: 'mulla_smael_theme_v1',
  LANG: 'mulla_smael_lang_v1',
};

export function loadGroups(): NoteGroup[] {
  try {
    const raw = localStorage.getItem(KEYS.GROUPS);
    if (!raw) return INITIAL_GROUPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_GROUPS;
  } catch {
    return INITIAL_GROUPS;
  }
}

export function saveGroups(groups: NoteGroup[]): void {
  try {
    localStorage.setItem(KEYS.GROUPS, JSON.stringify(groups));
  } catch {
    // Storage quota exceeded or restricted
  }
}

export function loadNotes(): NoteItem[] {
  try {
    const raw = localStorage.getItem(KEYS.NOTES);
    if (!raw) return INITIAL_NOTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_NOTES;
  } catch {
    return INITIAL_NOTES;
  }
}

export function saveNotes(notes: NoteItem[]): void {
  try {
    localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
  } catch {
    // Storage quota exceeded or restricted
  }
}

export function hasSeenWelcome(): boolean {
  try {
    return localStorage.getItem(KEYS.WELCOMED) === 'true';
  } catch {
    return false;
  }
}

export function markWelcomeSeen(): void {
  try {
    localStorage.setItem(KEYS.WELCOMED, 'true');
  } catch {
    // Ignore
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(KEYS.THEME);
    if (val === 'dark' || val === 'light') return val;
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore
  }
}

export function loadLanguage(): AppLanguage {
  try {
    const val = localStorage.getItem(KEYS.LANG);
    return val === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem(KEYS.LANG, lang);
  } catch {
    // Ignore
  }
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}
