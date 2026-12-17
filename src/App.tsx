import React, {useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  Briefcase,
  Code2,
  Edit3,
  FileText,
  Folder,
  FolderKanban,
  HelpCircle,
  Moon,
  PenTool,
  Pin,
  Plus,
  Search,
  Star,
  Sun,
  Table as TableIcon,
  Trash2,
  Users,
  WifiOff,
} from 'lucide-react';
import {AppIcon} from './components/AppIcon';
import {DistributeSheet} from './components/DistributeSheet';
import {GroupModal} from './components/GroupModal';
import {NoteEditor} from './components/NoteEditor';
import {PWAInstallButton} from './components/PWAInstallButton';
import {WelcomeModal} from './components/WelcomeModal';
import {useOnlineStatus} from './hooks/usePWAInstall';
import {
  AppLanguage,
  BlockType,
  GroupColorId,
  MobileTab,
  NoteBlock,
  NoteGroup,
  NoteItem,
} from './types';
import {
  hasSeenWelcome,
  loadGroups,
  loadLanguage,
  loadNotes,
  loadTheme,
  markWelcomeSeen,
  saveGroups,
  saveLanguage,
  saveNotes,
  saveTheme,
  stripHtml,
} from './utils/storage';

const GROUP_ACCENT_STYLES: Record<GroupColorId, string> = {
  emerald: 'bg-emerald-800/10 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  cobalt: 'bg-blue-700/10 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
  gold: 'bg-amber-600/15 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  teal: 'bg-teal-700/10 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300',
  rose: 'bg-rose-700/10 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
  slate: 'bg-slate-700/10 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300',
};

function renderGroupIcon(icon: NoteGroup['icon'], className = 'w-4 h-4') {
  switch (icon) {
    case 'book':
      return <BookOpen className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Folder className={className} />;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [groups, setGroups] = useState<NoteGroup[]>(() => loadGroups());
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotes());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [language, setLanguage] = useState<AppLanguage>(() => loadLanguage());

  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => {
    const initial = loadNotes();
    return initial[0]?.id ?? null;
  });
  const [mobileEditingNoteId, setMobileEditingNoteId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('notes');
  const [searchQuery, setSearchQuery] = useState('');

  const [isFirstVisit, setIsFirstVisit] = useState<boolean>(() => !hasSeenWelcome());
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => !hasSeenWelcome());

  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<NoteGroup | null>(null);
  const [distributeNoteId, setDistributeNoteId] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    saveGroups(groups);
  }, [groups]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const handleCloseWelcome = () => {
    markWelcomeSeen();
    setIsFirstVisit(false);
    setWelcomeOpen(false);
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (selectedGroupId === 'unassigned') {
          if (note.groupIds.length > 0) return false;
        } else if (selectedGroupId !== 'all') {
          if (!note.groupIds.includes(selectedGroupId)) return false;
        }
        if (!q) return true;
        if (note.title.toLowerCase().includes(q)) return true;
        return note.blocks.some((blk) => {
          if (blk.type === 'text') return stripHtml(blk.html).toLowerCase().includes(q);
          if (blk.type === 'table') {
            return (
              blk.title.toLowerCase().includes(q) ||
              blk.rows.some((r) => r.some((c) => c.toLowerCase().includes(q)))
            );
          }
          return blk.title.toLowerCase().includes(q);
        });
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, selectedGroupId, searchQuery]);

  const activeDesktopNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) ?? filteredNotes[0] ?? null,
    [notes, activeNoteId, filteredNotes]
  );

  const activeMobileNote = useMemo(
    () => notes.find((n) => n.id === mobileEditingNoteId) ?? null,
    [notes, mobileEditingNoteId]
  );

  const distributeTargetNote = useMemo(
    () => notes.find((n) => n.id === distributeNoteId) ?? null,
    [notes, distributeNoteId]
  );

  const createNoteWithStarter = (starterType: BlockType) => {
    const now = Date.now();
    const uid = `${now}-${Math.random().toString(36).slice(2, 6)}`;
    let starterBlock: NoteBlock;

    if (starterType === 'table') {
      starterBlock = {
        id: `blk-${uid}`,
        type: 'table',
        title: language === 'ar' ? 'جدول حسابي جديد' : 'Smart Table',
        hasHeader: true,
        rows:
          language === 'ar'
            ? [
                ['البند', 'الكمية', 'السعر', 'الإجمالي'],
                ['عنصر ١', '1', '50', '=B2*C2'],
                ['عنصر ٢', '2', '25', '=B3*C3'],
                ['المجموع', '=SUM(B2:B3)', '-', '=SUM(D2:D3)'],
              ]
            : [
                ['Item', 'Qty', 'Unit Price', 'Total'],
                ['Item 1', '1', '50', '=B2*C2'],
                ['Item 2', '2', '25', '=B3*C3'],
                ['Total', '=SUM(B2:B3)', '-', '=SUM(D2:D3)'],
              ],
      };
    } else if (starterType === 'sketch') {
      starterBlock = {
        id: `blk-${uid}`,
        type: 'sketch',
        title: language === 'ar' ? 'لوحة رسم وتخطيط' : 'Hand Sketch',
        dataUrl: '',
        paperStyle: 'grid',
        aspectRatio: 900 / 520,
      };
    } else {
      starterBlock = {
        id: `blk-${uid}`,
        type: 'text',
        dir: language === 'ar' ? 'rtl' : 'ltr',
        html: '<p></p>',
      };
    }

    const defaultTitle =
      starterType === 'table'
        ? language === 'ar'
          ? 'جدول ملاحظات جديد'
          : 'New Smart Sheet'
        : starterType === 'sketch'
          ? language === 'ar'
            ? 'رسم وتخطيط جديد'
            : 'New Sketch Note'
          : language === 'ar'
            ? 'ملاحظة جديدة'
            : 'Untitled Note';

    const assignedGroupIds =
      selectedGroupId !== 'all' && selectedGroupId !== 'unassigned'
        ? [selectedGroupId]
        : groups[0]
          ? [groups[0].id]
          : [];

    const newNote: NoteItem = {
      id: `note-${uid}`,
      title: defaultTitle,
      groupIds: assignedGroupIds,
      blocks: [starterBlock],
      pinned: false,
      dir: language === 'ar' ? 'rtl' : 'ltr',
      createdAt: now,
      updatedAt: now,
    };

    setNotes((prev) => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    setMobileEditingNoteId(newNote.id);
    setMobileTab('notes');
  };

  const handleUpdateNote = (updated: NoteItem) => {
    setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (activeNoteId === noteId) {
      setActiveNoteId(null);
    }
    if (mobileEditingNoteId === noteId) {
      setMobileEditingNoteId(null);
    }
  };

  const handleUpdateNoteGroups = (noteId: string, groupIds: string[]) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? {...n, groupIds, updatedAt: Date.now()} : n
      )
    );
  };

  const handleSaveGroup = (
    groupData: Omit<NoteGroup, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setGroups((prev) =>
        prev.map((g) => (g.id === existingId ? {...g, ...groupData} : g))
      );
    } else {
      const created: NoteGroup = {
        ...groupData,
        id: `grp-${Date.now()}`,
        createdAt: Date.now(),
      };
      setGroups((prev) => [...prev, created]);
      setSelectedGroupId(created.id);
    }
  };

  const handleDeleteGroup = (groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    setNotes((prev) =>
      prev.map((n) => ({
        ...n,
        groupIds: n.groupIds.filter((id) => id !== groupId),
      }))
    );
    if (selectedGroupId === groupId) {
      setSelectedGroupId('all');
    }
  };

  const getNotePreview = (note: NoteItem): string => {
    for (const blk of note.blocks) {
      if (blk.type === 'text') {
        const txt = stripHtml(blk.html);
        if (txt) return txt;
      } else if (blk.type === 'table') {
        return `${blk.title || 'Table'} · ${blk.rows.length} rows`;
      } else if (blk.type === 'sketch') {
        return blk.title || 'Drawing canvas';
      }
    }
    return language === 'ar' ? 'ملاحظة فارغة' : 'Empty note';
  };

  const formatTimeShort = (ts: number) =>
    new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));

  // If mobile is actively editing a note, show full-screen mobile NoteEditor
  if (mobileEditingNoteId && activeMobileNote) {
    return (
      <div className="lg:hidden min-h-[100dvh] flex flex-col bg-[#f4f6f5] dark:bg-[#091210]">
        <NoteEditor
          note={activeMobileNote}
          groups={groups}
          language={language}
          onBackMobile={() => setMobileEditingNoteId(null)}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
          onOpenDistribute={() => setDistributeNoteId(activeMobileNote.id)}
        />
        <DistributeSheet
          isOpen={!!distributeNoteId}
          note={distributeTargetNote}
          groups={groups}
          language={language}
          onClose={() => setDistributeNoteId(null)}
          onUpdateGroups={handleUpdateNoteGroups}
        />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#f4f6f5] dark:bg-[#091210] text-slate-900 dark:text-slate-100">
      {/* Top Bar: Clean 3-zone header on desktop, compact 56px app bar on mobile */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#0f1b18]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-emerald-950 px-4 lg:px-6 flex items-center justify-between gap-4 sm:gap-8 pt-safe">
        <div className="flex items-center gap-3 shrink-0">
          <AppIcon size="sm" />
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            Mulla smael
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => setSelectedGroupId('all')}
            className="hover:text-emerald-800 dark:hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'ar' ? 'كل الملاحظات' : 'All Notes'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingGroup(null);
              setGroupModalOpen(true);
            }}
            className="hover:text-emerald-800 dark:hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'ar' ? 'مجموعة جديدة' : 'New Group'}
          </button>
          <button
            type="button"
            onClick={() => setWelcomeOpen(true)}
            className="hover:text-emerald-800 dark:hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'ar' ? 'دليل الاستخدام' : 'Guide'}
          </button>
          <button
            type="button"
            onClick={() => setLanguage((l) => (l === 'en' ? 'ar' : 'en'))}
            className="hover:text-emerald-800 dark:hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'ar' ? 'English' : 'العربية'}
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <PWAInstallButton language={language} variant="compact" />
          </div>

          <button
            type="button"
            onClick={() => setLanguage((l) => (l === 'en' ? 'ar' : 'en'))}
            aria-label="Toggle language"
            className="lg:hidden min-h-[40px] px-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-950 whitespace-nowrap"
          >
            {language === 'ar' ? 'EN' : 'عربي'}
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle color theme"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-emerald-950 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => createNoteWithStarter('text')}
            className="min-h-[40px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'ملاحظة جديدة' : 'New Note'}</span>
          </button>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-[260px_340px_1fr] lg:h-[calc(100dvh-3.5rem)] lg:overflow-hidden">
        {/* Column 1: Desktop Groups Sidebar */}
        <aside className="hidden lg:flex flex-col border-r border-slate-200/80 dark:border-emerald-950 bg-white dark:bg-[#0e1916] overflow-y-auto p-4 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 pb-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {language === 'ar' ? 'الملاحظات والمجموعات' : 'Library & Groups'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingGroup(null);
                  setGroupModalOpen(true);
                }}
                title="Create new group"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-emerald-800 dark:text-amber-300 hover:bg-emerald-50 dark:hover:bg-emerald-950"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSelectedGroupId('all')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                selectedGroupId === 'all'
                  ? 'bg-emerald-800 text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-950/60'
              }`}
            >
              <span className="truncate">{language === 'ar' ? 'جميع الملاحظات' : 'All Notes'}</span>
              <span className="text-xs font-mono-tabular opacity-80">{notes.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedGroupId('unassigned')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                selectedGroupId === 'unassigned'
                  ? 'bg-emerald-800 text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-950/60'
              }`}
            >
              <span className="truncate">{language === 'ar' ? 'غير موزعة' : 'Unassigned'}</span>
              <span className="text-xs font-mono-tabular opacity-80">
                {notes.filter((n) => n.groupIds.length === 0).length}
              </span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {language === 'ar' ? 'مجموعات التوزيع' : 'Distribution Groups'}
            </div>
            {groups.map((grp) => {
              const count = notes.filter((n) => n.groupIds.includes(grp.id)).length;
              const active = selectedGroupId === grp.id;
              return (
                <div
                  key={grp.id}
                  className={`group rounded-xl flex items-center justify-between pr-1.5 transition-colors ${
                    active
                      ? 'bg-emerald-800/10 dark:bg-emerald-900/40 text-emerald-950 dark:text-white'
                      : 'hover:bg-slate-100/80 dark:hover:bg-emerald-950/50 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId(grp.id)}
                    className="flex-1 min-w-0 px-3 py-2.5 flex items-center gap-2.5 text-start"
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${GROUP_ACCENT_STYLES[grp.color]}`}
                    >
                      {renderGroupIcon(grp.icon, 'w-3.5 h-3.5')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{grp.name}</div>
                      {grp.arabicName && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-arabic truncate">
                          {grp.arabicName}
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-mono-tabular text-slate-400 shrink-0">
                      {count}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingGroup(grp);
                      setGroupModalOpen(true);
                    }}
                    title="Edit group"
                    className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white transition-opacity"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Creator Attribution Footer in Sidebar */}
          <div className="mt-auto pt-4 border-t border-slate-100 dark:border-emerald-950 px-2 space-y-2">
            <button
              type="button"
              onClick={() => setWelcomeOpen(true)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-emerald-950 flex items-center justify-center gap-2"
            >
              <HelpCircle className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
              <span>{language === 'ar' ? 'الترحيب والتعليمات' : 'Welcome & Instructions'}</span>
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug text-center">
              Ismail Safaa Abdullah Al-Dossari
            </p>
          </div>
        </aside>

        {/* Column 2: Notes Feed (or Mobile Groups Tab) */}
        <section
          className={`flex flex-col border-r border-slate-200/80 dark:border-emerald-950 bg-[#f8faf9] dark:bg-[#0b1512] lg:overflow-hidden pb-20 lg:pb-0 ${
            mobileTab === 'groups' ? 'flex-1' : 'flex-1'
          }`}
        >
          {/* Mobile Groups View */}
          {mobileTab === 'groups' ? (
            <div className="lg:hidden p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                    {language === 'ar' ? 'مجموعات الملاحظات' : 'Note Groups'}
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {language === 'ar'
                      ? 'نظّم ووزّع ملاحظاتك على المجموعات'
                      : 'Organize and distribute notes across groups'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingGroup(null);
                    setGroupModalOpen(true);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'ar' ? 'مجموعة' : 'Add Group'}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {groups.map((grp) => {
                  const count = notes.filter((n) => n.groupIds.includes(grp.id)).length;
                  return (
                    <div
                      key={grp.id}
                      className="rounded-2xl bg-white dark:bg-[#111e1b] border border-slate-200/80 dark:border-emerald-900/60 p-4 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGroupId(grp.id);
                          setMobileTab('notes');
                        }}
                        className="flex-1 min-w-0 flex items-center gap-3 text-start"
                      >
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${GROUP_ACCENT_STYLES[grp.color]}`}
                        >
                          {renderGroupIcon(grp.icon, 'w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {grp.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {grp.arabicName ? `${grp.arabicName} · ` : ''}
                            {count} {language === 'ar' ? 'ملاحظات' : 'notes'}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGroup(grp);
                            setGroupModalOpen(true);
                          }}
                          aria-label="Edit group"
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-emerald-950"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {groups.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteGroup(grp.id)}
                            aria-label="Delete group"
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <PWAInstallButton language={language} variant="full" />
              </div>
            </div>
          ) : (
            <>
              {/* Search & Quick Tool Starters */}
              <div className="p-3.5 space-y-3 border-b border-slate-200/70 dark:border-emerald-950 bg-white dark:bg-[#0e1916]">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      language === 'ar'
                        ? 'ابحث في الملاحظات والجداول...'
                        : 'Search notes, tables, groups...'
                    }
                    className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-slate-100/80 dark:bg-[#13221e] border border-transparent focus:border-emerald-700 text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                {/* Mobile Horizontal Group Filter Strip */}
                <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId('all')}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      selectedGroupId === 'all'
                        ? 'bg-emerald-800 text-white'
                        : 'bg-slate-100 dark:bg-[#13221e] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {language === 'ar' ? 'الكل' : 'All'} ({notes.length})
                  </button>
                  {groups.map((grp) => (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => setSelectedGroupId(grp.id)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        selectedGroupId === grp.id
                          ? 'bg-emerald-800 text-white'
                          : 'bg-slate-100 dark:bg-[#13221e] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {grp.name}
                    </button>
                  ))}
                </div>

                {/* 3 Quick Tool Starters (Word + Excel + Sketch) */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => createNoteWithStarter('text')}
                    className="min-h-[42px] px-2 rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-white dark:bg-[#13221e] hover:bg-slate-50 dark:hover:bg-emerald-950 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-400 shrink-0" />
                    <span className="truncate">{language === 'ar' ? 'نص' : 'Word'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => createNoteWithStarter('table')}
                    className="min-h-[42px] px-2 rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-white dark:bg-[#13221e] hover:bg-slate-50 dark:hover:bg-emerald-950 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <TableIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-400 shrink-0" />
                    <span className="truncate">{language === 'ar' ? 'جدول' : 'Excel'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => createNoteWithStarter('sketch')}
                    className="min-h-[42px] px-2 rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-white dark:bg-[#13221e] hover:bg-slate-50 dark:hover:bg-emerald-950 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-400 shrink-0" />
                    <span className="truncate">{language === 'ar' ? 'رسم' : 'Sketch'}</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Notes List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {filteredNotes.length === 0 ? (
                  <div className="py-12 px-4 text-center space-y-3">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {language === 'ar'
                        ? 'لا توجد ملاحظات في هذه المجموعة بعد'
                        : 'No notes in this view yet'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {language === 'ar'
                        ? 'اضغط على نص أو جدول أو رسم أعلاه لإنشاء أول ملاحظة.'
                        : 'Tap Word, Excel, or Sketch above to create your first note.'}
                    </p>
                  </div>
                ) : (
                  filteredNotes.map((note) => {
                    const isSelectedDesktop = activeDesktopNote?.id === note.id;
                    const noteGroupNames = groups
                      .filter((g) => note.groupIds.includes(g.id))
                      .map((g) => g.name);

                    const hasTable = note.blocks.some((b) => b.type === 'table');
                    const hasSketch = note.blocks.some((b) => b.type === 'sketch');
                    const blockSummary = [
                      hasTable ? (language === 'ar' ? 'جدول' : 'Sheet') : null,
                      hasSketch ? (language === 'ar' ? 'رسم' : 'Sketch') : null,
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => {
                          setActiveNoteId(note.id);
                          if (window.innerWidth < 1024) {
                            setMobileEditingNoteId(note.id);
                          }
                        }}
                        className={`w-full text-start rounded-2xl p-4 border transition-colors ${
                          isSelectedDesktop
                            ? 'bg-white dark:bg-[#132420] border-emerald-700/60 dark:border-amber-400/50 shadow-xs'
                            : 'bg-white/85 dark:bg-[#101c19] border-slate-200/70 dark:border-emerald-950 hover:bg-white dark:hover:bg-[#13221e]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            dir="auto"
                            className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1"
                          >
                            {note.title || (language === 'ar' ? 'ملاحظة بدون عنوان' : 'Untitled Note')}
                          </h3>
                          {note.pinned && (
                            <Pin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          )}
                        </div>

                        <p
                          dir="auto"
                          className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed"
                        >
                          {getNotePreview(note)}
                        </p>

                        {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{formatTimeShort(note.updatedAt)}</span>
                          {noteGroupNames.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-800 dark:text-amber-300 font-medium truncate max-w-[180px]">
                                {noteGroupNames.join(', ')}
                              </span>
                            </>
                          )}
                          {blockSummary && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{blockSummary}</span>
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </section>

        {/* Column 3: Desktop Note Editor Workspace */}
        <main className="hidden lg:flex flex-col overflow-hidden bg-[#f4f6f5] dark:bg-[#091210]">
          {activeDesktopNote ? (
            <NoteEditor
              note={activeDesktopNote}
              groups={groups}
              language={language}
              onBackMobile={() => setMobileEditingNoteId(null)}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onOpenDistribute={() => setDistributeNoteId(activeDesktopNote.id)}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <AppIcon size="lg" />
              <div className="space-y-1.5 max-w-md">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {language === 'ar'
                    ? 'اختر ملاحظة أو أنشئ ملاحظة جديدة'
                    : 'Select or create a note'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {language === 'ar'
                    ? 'اجمع بين النصوص والجداول الحسابية والرسومات ووزعها على مجموعاتك.'
                    : 'Combine rich text, smart calculation tables, and hand sketches in any note and distribute across your groups.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => createNoteWithStarter('text')}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
              >
                {language === 'ar' ? 'إنشاء ملاحظة جديدة' : 'Create New Note'}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0f1b18]/95 backdrop-blur-md border-t border-slate-200 dark:border-emerald-950 pb-safe"
      >
        <div className="grid grid-cols-3 items-center h-16">
          <button
            type="button"
            onClick={() => setMobileTab('notes')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              mobileTab === 'notes'
                ? 'text-emerald-800 dark:text-amber-300'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[11px] font-semibold tracking-tight">
              {language === 'ar' ? 'الملاحظات' : 'Notes'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('groups')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              mobileTab === 'groups'
                ? 'text-emerald-800 dark:text-amber-300'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <FolderKanban className="w-5 h-5" />
            <span className="text-[11px] font-semibold tracking-tight">
              {language === 'ar' ? 'المجموعات' : 'Groups'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setWelcomeOpen(true)}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-slate-500 dark:text-slate-400 hover:text-emerald-800 dark:hover:text-amber-300 transition-colors"
          >
            <HelpCircle className="w-5 h-5" />
            <span className="text-[11px] font-semibold tracking-tight">
              {language === 'ar' ? 'التعليمات' : 'Guide'}
            </span>
          </button>
        </div>
      </nav>

      {/* Non-intrusive Offline Banner when disconnected */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-4 h-4" />
          <span>
            {language === 'ar'
              ? 'وضع عدم الاتصال — يتم الحفظ محلياً'
              : 'Offline Mode — Notes saved on device'}
          </span>
        </div>
      )}

      {/* Modals & Sheets */}
      <WelcomeModal
        isOpen={welcomeOpen}
        isFirstVisit={isFirstVisit}
        initialLanguage={language}
        onClose={handleCloseWelcome}
      />

      <GroupModal
        isOpen={groupModalOpen}
        editingGroup={editingGroup}
        language={language}
        onClose={() => {
          setGroupModalOpen(false);
          setEditingGroup(null);
        }}
        onSave={handleSaveGroup}
      />

      <DistributeSheet
        isOpen={!!distributeNoteId}
        note={distributeTargetNote}
        groups={groups}
        language={language}
        onClose={() => setDistributeNoteId(null)}
        onUpdateGroups={handleUpdateNoteGroups}
      />
    </div>
  );
}
