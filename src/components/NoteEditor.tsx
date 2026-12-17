import React from 'react';
import {
  ArrowLeft,
  FileText,
  PenTool,
  Pin,
  Share2,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import {
  AppLanguage,
  NoteBlock,
  NoteGroup,
  NoteItem,
  SketchBlock,
  TableBlock,
  TextBlock,
} from '../types';
import {RichTextBlockEditor} from './RichTextBlockEditor';
import {SpreadsheetBlockEditor} from './SpreadsheetBlockEditor';
import {SketchBlockEditor} from './SketchBlockEditor';

interface NoteEditorProps {
  note: NoteItem;
  groups: NoteGroup[];
  language: AppLanguage;
  onBackMobile: () => void;
  onUpdateNote: (updated: NoteItem) => void;
  onDeleteNote: (noteId: string) => void;
  onOpenDistribute: () => void;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({
  note,
  groups,
  language,
  onBackMobile,
  onUpdateNote,
  onDeleteNote,
  onOpenDistribute,
}) => {
  const assignedGroups = groups.filter((g) => note.groupIds.includes(g.id));

  const updateBlock = (updatedBlock: NoteBlock) => {
    onUpdateNote({
      ...note,
      updatedAt: Date.now(),
      blocks: note.blocks.map((b) => (b.id === updatedBlock.id ? updatedBlock : b)),
    });
  };

  const deleteBlock = (blockId: string) => {
    if (note.blocks.length <= 1) return;
    onUpdateNote({
      ...note,
      updatedAt: Date.now(),
      blocks: note.blocks.filter((b) => b.id !== blockId),
    });
  };

  const addTextBlock = () => {
    const newBlock: TextBlock = {
      id: createId('txt'),
      type: 'text',
      dir: language === 'ar' ? 'rtl' : 'ltr',
      html: '<p></p>',
    };
    onUpdateNote({
      ...note,
      updatedAt: Date.now(),
      blocks: [...note.blocks, newBlock],
    });
  };

  const addTableBlock = () => {
    const newBlock: TableBlock = {
      id: createId('tbl'),
      type: 'table',
      title: language === 'ar' ? 'جدول بيانات جديد' : 'New Smart Table',
      hasHeader: true,
      rows:
        language === 'ar'
          ? [
              ['البند', 'العدد', 'القيمة', 'المجموع'],
              ['عنصر ١', '2', '25', '=B2*C2'],
              ['عنصر ٢', '3', '15', '=B3*C3'],
              ['الإجمالي', '=SUM(B2:B3)', '-', '=SUM(D2:D3)'],
            ]
          : [
              ['Item', 'Qty', 'Price', 'Total'],
              ['Item 1', '2', '25', '=B2*C2'],
              ['Item 2', '3', '15', '=B3*C3'],
              ['Grand Total', '=SUM(B2:B3)', '-', '=SUM(D2:D3)'],
            ],
    };
    onUpdateNote({
      ...note,
      updatedAt: Date.now(),
      blocks: [...note.blocks, newBlock],
    });
  };

  const addSketchBlock = () => {
    const newBlock: SketchBlock = {
      id: createId('skt'),
      type: 'sketch',
      title: language === 'ar' ? 'لوحة رسم وتخطيط' : 'Sketch & Diagram',
      dataUrl: '',
      paperStyle: 'grid',
      aspectRatio: 900 / 520,
    };
    onUpdateNote({
      ...note,
      updatedAt: Date.now(),
      blocks: [...note.blocks, newBlock],
    });
  };

  const formattedDate = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(note.updatedAt));

  return (
    <div className="flex flex-col h-full bg-[#f4f6f5] dark:bg-[#091210]">
      {/* Sticky Note Editor Toolbar */}
      <div className="sticky top-0 z-20 flex items-center justify-between gap-2 px-3 sm:px-6 py-2.5 bg-white/95 dark:bg-[#0f1b18]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-emerald-950">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Back to notes list"
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-950"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenDistribute}
            className="min-h-[42px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-4 h-4" />
            <span>{language === 'ar' ? 'توزيع ومشاركة' : 'Distribute'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              onUpdateNote({
                ...note,
                pinned: !note.pinned,
                updatedAt: Date.now(),
              })
            }
            title={note.pinned ? 'Unpin note' : 'Pin note'}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors ${
              note.pinned
                ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-emerald-950'
            }`}
          >
            <Pin className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteNote(note.id)}
            title={language === 'ar' ? 'حذف الملاحظة' : 'Delete note'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Note Canvas */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-5 pb-28 lg:pb-12">
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Title & Clean Unboxed Metadata */}
          <div className="space-y-2 px-1">
            <input
              type="text"
              dir="auto"
              value={note.title}
              onChange={(e) =>
                onUpdateNote({
                  ...note,
                  title: e.target.value,
                  updatedAt: Date.now(),
                })
              }
              placeholder={language === 'ar' ? 'عنوان الملاحظة...' : 'Note title...'}
              className="w-full bg-transparent text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white focus:outline-none"
            />

            {/* Unboxed Metadata (Zero-Pill Discipline) */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{formattedDate}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenDistribute}
                className="text-emerald-800 dark:text-amber-300 font-medium hover:underline"
              >
                {assignedGroups.length > 0
                  ? assignedGroups.map((g) => g.name).join(' · ')
                  : language === 'ar'
                    ? 'غير موزعة — اضغط للتوزيع'
                    : 'Unassigned — Tap to distribute'}
              </button>
            </div>
          </div>

          {/* Modular Note Blocks (Word Text + Excel Tables + Touch Sketches) */}
          <div className="space-y-4">
            {note.blocks.map((block) => {
              if (block.type === 'text') {
                return (
                  <RichTextBlockEditor
                    key={block.id}
                    block={block}
                    language={language}
                    canDelete={note.blocks.length > 1}
                    onChange={(u) => updateBlock(u)}
                    onDelete={() => deleteBlock(block.id)}
                  />
                );
              }
              if (block.type === 'table') {
                return (
                  <SpreadsheetBlockEditor
                    key={block.id}
                    block={block}
                    language={language}
                    canDelete={note.blocks.length > 1}
                    onChange={(u) => updateBlock(u)}
                    onDelete={() => deleteBlock(block.id)}
                  />
                );
              }
              return (
                <SketchBlockEditor
                  key={block.id}
                  block={block}
                  language={language}
                  canDelete={note.blocks.length > 1}
                  onChange={(u) => updateBlock(u)}
                  onDelete={() => deleteBlock(block.id)}
                />
              );
            })}
          </div>

          {/* Simple Add Tool Strip (Word + Excel + Draw) */}
          <div className="pt-2">
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-emerald-800/70 bg-white/70 dark:bg-[#101c19]/70 p-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 px-1">
                {language === 'ar' ? 'إضافة أداة للملاحظة:' : 'Add block to note:'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={addTextBlock}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#142420] border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-emerald-950 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
                  <span>{language === 'ar' ? '+ نص (Word)' : '+ Text (Word)'}</span>
                </button>
                <button
                  type="button"
                  onClick={addTableBlock}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#142420] border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-emerald-950 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <TableIcon className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
                  <span>{language === 'ar' ? '+ جدول (Excel)' : '+ Table (Excel)'}</span>
                </button>
                <button
                  type="button"
                  onClick={addSketchBlock}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#142420] border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-emerald-950 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <PenTool className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
                  <span>{language === 'ar' ? '+ رسم وتخطيط' : '+ Sketch'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
