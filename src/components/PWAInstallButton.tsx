import React, {useState} from 'react';
import {Download, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {AppLanguage} from '../types';

interface PWAInstallButtonProps {
  language?: AppLanguage;
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language = 'en',
  variant = 'compact',
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const label = isInstallable
    ? language === 'ar'
      ? 'تثبيت التطبيق'
      : 'Install App'
    : language === 'ar'
      ? 'تثبيت على أندرويد'
      : 'Android App';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'full'
            ? 'w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-emerald-700/25 dark:border-emerald-400/25 bg-emerald-50/70 dark:bg-emerald-950/50 px-4 py-2.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap shrink-0'
            : 'min-h-[44px] flex items-center gap-2 rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-white dark:bg-[#13221e] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-emerald-950/60 transition-colors whitespace-nowrap shrink-0'
        }
      >
        {isInstallable ? <Download className="w-4 h-4 text-emerald-700 dark:text-amber-400" /> : <Smartphone className="w-4 h-4 text-emerald-700 dark:text-amber-400" />}
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#121f1c] border border-slate-200 dark:border-emerald-900/60 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          >
            <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {isIOS
                  ? language === 'ar'
                    ? 'التثبيت على iPhone / iPad'
                    : 'Install on iPhone / iPad'
                  : language === 'ar'
                    ? 'تثبيت مُلّا إسماعيل على أندرويد'
                    : 'Install Mulla smael on Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-emerald-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
                <li>
                  {language === 'ar'
                    ? 'اضغط على زر المشاركة (Share) في شريط المتصفح.'
                    : 'Tap the Share button in Safari toolbar.'}
                </li>
                <li>
                  {language === 'ar'
                    ? 'اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                    : 'Scroll down and tap Add to Home Screen.'}
                </li>
              </ol>
            ) : (
              <div className="mt-4 space-y-4">
                <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
                  <li>
                    {language === 'ar'
                      ? 'افتح التطبيق في متصفح Chrome على هاتف الأندرويد.'
                      : 'Open this app in Google Chrome on your Android phone or tablet.'}
                  </li>
                  <li>
                    {language === 'ar'
                      ? 'اضغط على قائمة الثلاث نقاط (⋮) أعلى الشاشة.'
                      : 'Tap the three-dot menu (⋮) in the top corner of Chrome.'}
                  </li>
                  <li>
                    {language === 'ar'
                      ? 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» ليعمل كبرنامج مستقل وبدون إنترنت.'
                      : 'Tap Install app or Add to Home screen to run Mulla smael offline like a native Android app with its IS geometric icon.'}
                  </li>
                </ol>

                <div className="rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-slate-50 dark:bg-[#0d1815] p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {language === 'ar'
                      ? 'تصدير ملف APK مستقل'
                      : 'Standalone Android APK Project Ready'}
                  </div>
                  <p className="leading-relaxed">
                    {language === 'ar'
                      ? 'تم تجهيز مجلد android بالكامل بأيقونة IS الهندسية. يمكنك رفعه إلى GitHub لبناء ملف Mulla-smael.apk تلقائياً، أو فتح مجلد android في Android Studio ثم اختيار Build APK.'
                      : 'The native android/ Capacitor project is pre-configured with the IS geometric launcher icons. Push to GitHub to build Mulla-smael.apk automatically via GitHub Actions, or open android/ in Android Studio and select Build APK.'}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[46px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              {language === 'ar' ? 'حسناً، فهمت' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
