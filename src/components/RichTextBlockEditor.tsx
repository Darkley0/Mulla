import React, {useEffect, useRef} from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CheckSquare,
  Heading1,
  Heading2,
  Italic,
  Languages,
  List,
  ListOrdered,
  Trash2,
  Underline,
} from 'lucide-react';
import {AppLanguage, TextBlock} from '../types';

interface RichTextBlockEditorProps {
  block: TextBlock;
  language: AppLanguage;
  canDelete: boolean;
  onChange: (updated: TextBlock) => void;
  onDelete: () => void;
}

const INK_COLORS = [
  {label: 'Default', hex: 'inherit'},
  {label: 'Emerald', hex: '#065f46'},
  {label: 'Gold', hex: '#b45309'},
  {label: 'Cobalt', hex: '#1d4ed8'},
  {label: 'Crimson', hex: '#be123c'},
];

export const RichTextBlockEditor: React.FC<RichTextBlockEditorProps> = ({
  block,
  language,
  canDelete,
  onChange,
  onDelete,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastBlockIdRef = useRef<string>('');

  useEffect(() => {
    if (editorRef.current && lastBlockIdRef.current !== block.id) {
      editorRef.current.innerHTML = block.html;
      lastBlockIdRef.current = block.id;
    }
  }, [block.id, block.html]);

  const emitHtml = () => {
    if (!editorRef.current) return;
    onChange({
      ...block,
      html: editorRef.current.innerHTML,
    });
  };

  const exec = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    emitHtml();
  };

  const insertChecklistItem = () => {
    editorRef.current?.focus();
    const snippet =
      '<div style="display:flex;align-items:center;gap:8px;margin:4px 0;"><input type="checkbox" style="width:16px;height:16px;accent-color:#065f46;" /><span>Task item</span></div>';
    document.execCommand('insertHTML', false, snippet);
    emitHtml();
  };

  const toggleDirection = () => {
    const nextDir = block.dir === 'rtl' ? 'ltr' : 'rtl';
    onChange({
      ...block,
      dir: nextDir,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-emerald-900/60 bg-white dark:bg-[#111e1b] overflow-hidden shadow-xs">
      {/* Compact scrollable Word-style ribbon */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-slate-100 dark:border-emerald-950 bg-slate-50/80 dark:bg-[#0d1815]">
        <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            title="Heading 1"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('formatBlock', 'H1');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Heading 2"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('formatBlock', 'H2');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Normal paragraph"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('formatBlock', 'P');
            }}
            className="min-w-[38px] min-h-[38px] px-2 flex items-center justify-center rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            P
          </button>

          <span className="w-px h-5 bg-slate-200 dark:bg-emerald-900 mx-1 shrink-0" />

          <button
            type="button"
            title="Bold"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('bold');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Italic"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('italic');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Underline"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('underline');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <Underline className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 dark:bg-emerald-900 mx-1 shrink-0" />

          <button
            type="button"
            title="Bullet List"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('insertUnorderedList');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('insertOrderedList');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Insert Checklist Item"
            onMouseDown={(e) => {
              e.preventDefault();
              insertChecklistItem();
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <CheckSquare className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 dark:bg-emerald-900 mx-1 shrink-0" />

          <button
            type="button"
            title="Align Left"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('justifyLeft');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Align Center"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('justifyCenter');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Align Right"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('justifyRight');
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors shrink-0"
          >
            <AlignRight className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 dark:bg-emerald-900 mx-1 shrink-0" />

          {/* Text Color Swatches */}
          <div className="flex items-center gap-1.5 px-1 shrink-0">
            {INK_COLORS.map((swatch) => (
              <button
                key={swatch.label}
                type="button"
                title={`Ink: ${swatch.label}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (swatch.hex === 'inherit') {
                    exec('removeFormat');
                  } else {
                    exec('foreColor', swatch.hex);
                  }
                }}
                className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 transition-transform active:scale-90"
                style={{
                  backgroundColor: swatch.hex === 'inherit' ? '#334155' : swatch.hex,
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleDirection}
            title="Toggle RTL / LTR text direction"
            className="min-h-[36px] px-2.5 flex items-center gap-1 rounded-lg text-xs font-semibold text-emerald-800 dark:text-amber-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 transition-colors whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{block.dir === 'rtl' ? 'RTL' : 'LTR'}</span>
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              title={language === 'ar' ? 'حذف الفقرة' : 'Delete text section'}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Editable Word-style surface */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        dir={block.dir}
        onInput={emitHtml}
        onBlur={emitHtml}
        data-placeholder={
          block.dir === 'rtl'
            ? 'اكتب ملاحظاتك هنا...'
            : 'Write your notes, outlines, or checklists here...'
        }
        className={`rich-editor-surface min-h-[140px] p-4 sm:p-5 text-[15px] leading-relaxed text-slate-800 dark:text-slate-100 ${
          block.dir === 'rtl' ? 'font-arabic text-right' : 'text-left'
        }`}
      />
    </div>
  );
};
