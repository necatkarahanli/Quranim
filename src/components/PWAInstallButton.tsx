import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../i18n/translations';

interface PWAInstallButtonProps {
  t: Translations;
  compact?: boolean;
}

export function PWAInstallButton({ t, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117] font-medium hover:bg-[#1eb076] dark:hover:bg-[#6df0b5] transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm w-full'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.actions.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f] text-[#1f1f1f] dark:text-[#e5e5e5] font-medium hover:bg-[#f1f2f4] dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm w-full'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.actions.installApp}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#141414] dark:text-[#f2f2f2]">
                  {t.settingsSheet.iosInstallTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.actions.close}
                  className="p-1 text-[#6b7280] hover:text-[#141414] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#4b5563] dark:text-[#c4c4c8] leading-relaxed">
                {t.settingsSheet.iosInstallSteps}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-lg bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117] text-sm font-medium cursor-pointer"
              >
                {t.actions.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
