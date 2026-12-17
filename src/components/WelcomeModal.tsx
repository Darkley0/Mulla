import React, {useState} from 'react';
import {BookOpen, FileSpreadsheet, FolderKanban, PenTool, Share2, X} from 'lucide-react';
import {AppIcon} from './AppIcon';
import {PWAInstallButton} from './PWAInstallButton';
import {AppLanguage} from '../types';

interface WelcomeModalProps {
  isOpen: boolean;
  isFirstVisit: boolean;
  initialLanguage: AppLanguage;
  onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  isOpen,
  isFirstVisit,
  initialLanguage,
  onClose,
}) => {
  const [guideLang, setGuideLang] = useState<AppLanguage>(initialLanguage);

  if (!isOpen) return null;

  const instructions =
    guideLang === 'ar'
      ? [
          {
            icon: FolderKanban,
            title: '١. تنظيم المجموعات وتوزيع الملاحظات',
            body: 'أنشئ مجموعات مخصصة مثل مجموعة الدراسة، مجموعة البرمجة، أو مجموعة العائلة. يمكنك توزيع أي ملاحظة على مجموعة واحدة أو عدة مجموعات بضغطة زر.',
          },
          {
            icon: BookOpen,
            title: '٢. الكتابة وتنسيق النصوص (مثل Word)',
            body: 'أضف عناوين رئيسية وفرعية، نصوص عريضة ومائلة، قوائم نقطية ومرقمة، مع دعم كامل للكتابة العربية والإنجليزية وتغيير اتجاه النص.',
          },
          {
            icon: FileSpreadsheet,
            title: '٣. الجداول الذكية والحسابات (مثل Excel)',
            body: 'أضف جداول مرنة تدعم المعادلات التلقائية مثل =SUM و =AVG و =COUNT والعمليات الحسابية المباشرة، مع إمكانية إضافة الصفوف والأعمدة وتصديرها.',
          },
          {
            icon: PenTool,
            title: '٤. الرسم والتخطيط اليدوي والمشاركة',
            body: 'ارسم المخططات والأفكار بإصبعك أو القلم على ورق أبيض أو مسطر أو شبكي، ثم احفظ الرسم داخل الملاحظة أو شارك الملاحظة فوراً مع مجموعاتك على أندرويد.',
          },
        ]
      : [
          {
            icon: FolderKanban,
            title: '1. Groups & Smart Distribution',
            body: 'Organize your notes into Study Group, Programming Group, Family Group, or create your own custom groups. Assign any note to one or multiple groups with one tap.',
          },
          {
            icon: BookOpen,
            title: '2. Rich Text Writing (Word Style)',
            body: 'Write clean notes with headings, bold, italic, underline, bullet lists, numbered lists, and seamless English (LTR) & Arabic (RTL) direction switching.',
          },
          {
            icon: FileSpreadsheet,
            title: '3. Smart Tables & Formulas (Excel Style)',
            body: 'Build mobile spreadsheets inside any note. Tap any cell to enter numbers or formulas like =SUM(B2:B4), =AVG(C2:C5), or =B2*C2, and export tables as CSV.',
          },
          {
            icon: PenTool,
            title: '4. Touch Sketching & Android Sharing',
            body: 'Draw diagrams, mind maps, or handwritten notes with your finger or stylus on blank, grid, or lined paper, then share notes directly to your group chats.',
          },
        ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#101c19] border border-slate-200 dark:border-emerald-900/60 shadow-2xl overflow-hidden">
        {/* Top bar inside welcome modal */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-100 dark:border-emerald-950 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <AppIcon size="sm" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                Mulla smael
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {guideLang === 'ar' ? 'الترحيب ودليل الاستخدام' : 'Welcome & Quick Guide'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-emerald-950/80">
              <button
                type="button"
                onClick={() => setGuideLang('ar')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  guideLang === 'ar'
                    ? 'bg-white dark:bg-emerald-800 text-emerald-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setGuideLang('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  guideLang === 'en'
                    ? 'bg-white dark:bg-emerald-800 text-emerald-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                English
              </button>
            </div>

            {!isFirstVisit && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close guide"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-emerald-950"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 space-y-6">
          {/* Mandatory Arabic Islamic Greeting & Creator Attribution Card */}
          <section
            dir="rtl"
            className="rounded-2xl bg-gradient-to-br from-[#06332c] to-[#0a4a3f] text-white p-5 sm:p-6 shadow-sm border border-amber-400/25 font-arabic"
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-right">
              <AppIcon size="lg" className="border-amber-400/40 shadow-md" />
              <div className="space-y-2.5">
                <p className="text-amber-300 text-sm font-semibold tracking-wide">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <h1 className="text-xl sm:text-2xl font-bold leading-snug text-white">
                  السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
                </h1>
                <p className="text-sm sm:text-[15px] leading-relaxed text-emerald-50/95">
                  أهلاً وسهلاً بكم في برنامج <strong>مُلّا إسماعيل (Mulla smael)</strong>؛ مساحة
                  عمل متكاملة ومبسطة للهواتف الذكية لتسجيل الملاحظات وتوزيعها على المجموعات مثل
                  مجموعة الدراسة، ومجموعة البرمجة، ومجموعة العائلة وغيرها. يجمع البرنامج بين
                  أدوات تحرير النصوص (على غرار Word) والجداول الحسابية الذكية (على غرار Excel)
                  مع لوحة الرسم والتخطيط اليدوي بلمسة واحدة.
                </p>
                <div className="pt-2 border-t border-white/15 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm text-amber-200 font-medium">
                  <span>إعداد وتصميم: إسماعيل صفاء عبد الله الدوسري</span>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr" className="text-emerald-100/90">
                    Created by Ismail Safaa Abdullah Al-Dossari
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Step-by-step instructions */}
          <section dir={guideLang === 'ar' ? 'rtl' : 'ltr'} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {guideLang === 'ar'
                  ? 'تعليمات الاستخدام السريع'
                  : 'How to Use Mulla smael'}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {guideLang === 'ar' ? '٤ خطوات بسيطة' : '4 Simple Steps'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {instructions.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-slate-50/70 dark:bg-[#14231f] p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-800/10 dark:bg-emerald-500/15 text-emerald-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {step.title}
                      </h4>
                    </div>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {step.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Android distribution tip */}
          <section
            dir={guideLang === 'ar' ? 'rtl' : 'ltr'}
            className="rounded-2xl border border-amber-500/25 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3"
          >
            <Share2 className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
              {guideLang === 'ar'
                ? 'يعمل التطبيق على جميع أجهزة أندرويد دون الحاجة للاتصال بالإنترنت، مع حفظ تلقائي للملاحظات والجداول والرسومات على جهازك وإمكانية مشاركتها مباشرة مع أي تطبيق مراسلة.'
                : 'Works smoothly on any Android phone or tablet offline. Your notes, spreadsheets, and sketches are saved automatically on your device and can be shared anytime.'}
            </div>
          </section>
        </div>

        {/* Sticky action footer */}
        <div className="px-5 py-4 border-t border-slate-100 dark:border-emerald-950 bg-white dark:bg-[#101c19] flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 pb-safe">
          <div className="sm:w-48">
            <PWAInstallButton language={guideLang} variant="full" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[46px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold px-6 transition-colors"
          >
            {guideLang === 'ar' ? 'ابدأ استخدام مُلّا إسماعيل' : 'Start Using Mulla smael'}
          </button>
        </div>
      </div>
    </div>
  );
};
