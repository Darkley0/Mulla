export type BlockType = 'text' | 'table' | 'sketch';

export interface TextBlock {
  id: string;
  type: 'text';
  html: string;
  dir: 'ltr' | 'rtl' | 'auto';
}

export interface TableBlock {
  id: string;
  type: 'table';
  title: string;
  rows: string[][];
  hasHeader: boolean;
}

export type SketchPaperStyle = 'blank' | 'grid' | 'lined' | 'dotted';

export interface SketchBlock {
  id: string;
  type: 'sketch';
  title: string;
  dataUrl: string;
  paperStyle: SketchPaperStyle;
  aspectRatio: number;
}

export type NoteBlock = TextBlock | TableBlock | SketchBlock;

export type GroupColorId = 'emerald' | 'gold' | 'cobalt' | 'rose' | 'slate' | 'teal';

export interface NoteGroup {
  id: string;
  name: string;
  arabicName?: string;
  description: string;
  color: GroupColorId;
  icon: 'book' | 'code' | 'users' | 'briefcase' | 'folder' | 'star';
  createdAt: number;
}

export interface NoteItem {
  id: string;
  title: string;
  groupIds: string[];
  blocks: NoteBlock[];
  pinned: boolean;
  dir: 'ltr' | 'rtl' | 'auto';
  createdAt: number;
  updatedAt: number;
}

export type AppLanguage = 'en' | 'ar';
export type MobileTab = 'notes' | 'groups' | 'guide';
