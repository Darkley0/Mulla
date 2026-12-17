import React, {useState} from 'react';
import {Check, Copy, Download, Share2, X} from 'lucide-react';
import {AppLanguage, NoteGroup, NoteItem} from '../types';
import {evaluateCellDisplay} from '../utils/formula';
import {stripHtml} from '../utils/storage';

interface DistributeSheetProps {
  isOpen: boolean;
  note: NoteItem | null;
  groups: NoteGroup[];
  language: AppLanguage;
  onClose: () => void;
  onUpdateGroups: (noteId: string, groupIds: string[]) => void;
}

export const DistributeSheet: React.FC<DistributeSheetProps> = ({
  isOpen,
  note,
  groups,
  language,
  onClose,
  onUpdateGroups,
}) => {
  const [feedback, setFeedback] = useState<string>('');

  if (!isOpen || !note) return null;

  const toggleGroup = (groupId: string) => {
    const exists = note.groupIds.includes(groupId);
    const nextIds = exists
      ? note.groupIds.filter((id) => id !== groupId)
      : [...note.groupIds, groupId];
    onUpdateGroups(note.id, nextIds);
  };

  const buildPlainTextSummary = (): string => {
    const groupNames = groups
      .filter((g) => note.groupIds.includes(g.id))
      .map((g) => g.name)
      .join(', ');

    const sections: string[] = [
      note.title || 'Untitled Note',
      groupNames ? `Groups: ${groupNames}` : '',
      '---',
    ];

    for (const blk of note.blocks) {
      if (blk.type === 'text') {
        const text = stripHtml(blk.html);
        if (text) sections.push(text);
      } else if (blk.type === 'table') {
        sections.push(`[Table: ${blk.title || 'Sheet'}]`);
        blk.rows.forEach((row, rIdx) => {
          const line = row
            .map((cell, cIdx) =>
              evaluateCellDisplay(cell, blk.rows, new Set(), `${rIdx}:${cIdx}`)
            )
            .join(' | ');
          sections.push(line);
        });
      } else if (blk.type === 'sketch') {
        sections.push(`[Sketch: ${blk.title || 'Drawing attached in Mulla smael'}]`);
      }
    }

    sections.push('', 'Shared via Mulla smael');
    return sections.filter(Boolean).join('\n');
  };

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2400);
  };

  const handleNativeShare = async () => {
    const text = buildPlainTextSummary();
    if (navigator.share) {
      try {
        await navigator.share({
          title: note.title || 'Mulla smael Note',
          text,
        });
        showTempFeedback(language === 'ar' ? 'تمت المشاركة' : 'Shared successfully');
        return;
      } catch {
        // User cancelled or share unsupported for payload
      }
    }
    await handleCopyText();
  };

  const handleCopyText = async () => {
    const text = buildPlainTextSummary();
    try {
      await navigator.clipboard.writeText(text);
      showTempFeedback(language === 'ar' ? 'تم النسخ للحافظة' : 'Copied to clipboard');
    } catch {
      showTempFeedback(language === 'ar' ? 'تعذر النسخ' : 'Copy unavailable');
    }
  };

  const handleDownloadNote = () => {
    const text = buildPlainTextSummary();
    const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(note.title || 'mulla-smael-note').toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showTempFeedback(language === 'ar' ? 'تم تنزيل الملف' : 'Note downloaded');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#101c19] border border-slate-200 dark:border-emerald-900/60 p-5 sm:p-6 shadow-2xl max-h-[88dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden shrink-0" />

        <div className="flex items-center justify-between gap-4 mb-4 shrink-0">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {language === 'ar' ? 'توزيع الملاحظة على المجموعات' : 'Distribute Note to Groups'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {note.title || (language === 'ar' ? 'ملاحظة بدون عنوان' : 'Untitled Note')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close distribute sheet"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-emerald-950 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Group toggle checklist */}
        <div className="flex-1 overflow-y-auto space-y-2 py-1">
          {groups.map((grp) => {
            const checked = note.groupIds.includes(grp.id);
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => toggleGroup(grp.id)}
                className={`w-full min-h-[54px] px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors text-start ${
                  checked
                    ? 'border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/60 dark:border-amber-400/50'
                    : 'border-slate-200 dark:border-emerald-900/60 hover:bg-slate-50 dark:hover:bg-emerald-950/30'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {grp.name}
                  </div>
                  {grp.arabicName && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-arabic truncate">
                      {grp.arabicName}
                    </div>
                  )}
                </div>

                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 transition-colors ${
                    checked
                      ? 'bg-emerald-800 border-emerald-800 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {checked && <Check className="w-4 h-4" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Share to external Android apps / copy / export */}
        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-emerald-950 space-y-3 shrink-0 pb-safe">
          {feedback && (
            <div className="text-xs font-semibold text-emerald-800 dark:text-amber-300 text-center">
              {feedback}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleNativeShare}
              className="min-h-[46px] px-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'مشاركة' : 'Share'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-emerald-950 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Copy className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'نسخ' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadNote}
              className="min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-emerald-950 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'ملف' : 'Save'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-emerald-950/60 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 transition-colors"
          >
            {language === 'ar' ? 'تم' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
