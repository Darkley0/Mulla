import React, {useEffect, useState} from 'react';
import {BookOpen, Briefcase, Code2, Folder, Star, Users, X} from 'lucide-react';
import {AppLanguage, GroupColorId, NoteGroup} from '../types';

interface GroupModalProps {
  isOpen: boolean;
  editingGroup: NoteGroup | null;
  language: AppLanguage;
  onClose: () => void;
  onSave: (groupData: Omit<NoteGroup, 'id' | 'createdAt'>, existingId?: string) => void;
}

const COLORS: {id: GroupColorId; label: string; dot: string}[] = [
  {id: 'emerald', label: 'Emerald', dot: '#065f46'},
  {id: 'cobalt', label: 'Cobalt', dot: '#1d4ed8'},
  {id: 'gold', label: 'Gold', dot: '#b45309'},
  {id: 'teal', label: 'Teal', dot: '#0f766e'},
  {id: 'rose', label: 'Rose', dot: '#be123c'},
  {id: 'slate', label: 'Slate', dot: '#334155'},
];

const ICONS: {id: NoteGroup['icon']; Icon: React.FC<{className?: string}>}[] = [
  {id: 'book', Icon: BookOpen},
  {id: 'code', Icon: Code2},
  {id: 'users', Icon: Users},
  {id: 'briefcase', Icon: Briefcase},
  {id: 'folder', Icon: Folder},
  {id: 'star', Icon: Star},
];

export const GroupModal: React.FC<GroupModalProps> = ({
  isOpen,
  editingGroup,
  language,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [arabicName, setArabicName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<GroupColorId>('emerald');
  const [icon, setIcon] = useState<NoteGroup['icon']>('folder');

  useEffect(() => {
    if (editingGroup) {
      setName(editingGroup.name);
      setArabicName(editingGroup.arabicName || '');
      setDescription(editingGroup.description);
      setColor(editingGroup.color);
      setIcon(editingGroup.icon);
    } else {
      setName('');
      setArabicName('');
      setDescription('');
      setColor('emerald');
      setIcon('folder');
    }
  }, [editingGroup, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(
      {
        name: name.trim(),
        arabicName: arabicName.trim() || undefined,
        description: description.trim() || 'Shared group notes and sheets.',
        color,
        icon,
      },
      editingGroup?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#101c19] border border-slate-200 dark:border-emerald-900/60 p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-4 mb-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingGroup
              ? language === 'ar'
                ? 'تعديل المجموعة'
                : 'Edit Group'
              : language === 'ar'
                ? 'إنشاء مجموعة جديدة'
                : 'Create New Group'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close group dialog"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-emerald-950"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'ar' ? 'اسم المجموعة' : 'Group Name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'ar' ? 'مثال: مجموعة الجامعة' : 'e.g. Research Group'}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50 dark:bg-[#0b1613] px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'ar' ? 'الاسم بالعربية (اختياري)' : 'Arabic Label (Optional)'}
            </label>
            <input
              type="text"
              dir="rtl"
              value={arabicName}
              onChange={(e) => setArabicName(e.target.value)}
              placeholder="مثال: مجموعة الأبحاث"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50 dark:bg-[#0b1613] px-3.5 text-sm font-arabic text-slate-900 dark:text-white focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'ar' ? 'وصف المجموعة' : 'Description'}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                language === 'ar' ? 'ملاحظات وجداول هذه المجموعة...' : 'What notes belong here?'
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50 dark:bg-[#0b1613] px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {language === 'ar' ? 'الأيقونة' : 'Icon'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ICONS.map(({id, Icon}) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIcon(id)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                      icon === id
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'border-slate-200 dark:border-emerald-900/60 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-emerald-950'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {language === 'ar' ? 'اللون' : 'Accent'}
              </span>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => setColor(c.id)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      color === c.id
                        ? 'border-slate-900 dark:border-white scale-110'
                        : 'border-transparent'
                    }`}
                    style={{backgroundColor: c.dot}}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-emerald-900/60 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-emerald-950"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              {editingGroup
                ? language === 'ar'
                  ? 'حفظ التعديلات'
                  : 'Save Group'
                : language === 'ar'
                  ? 'إنشاء المجموعة'
                  : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
