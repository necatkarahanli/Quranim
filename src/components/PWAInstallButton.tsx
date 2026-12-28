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
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] font-medium hover:bg-[#12614a] dark:hover:bg-[#3cc094] transition-colors cursor-pointer whitespace-nowrap ${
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
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#1c2f29] dark:text-[#e1ebe6] font-medium hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm w-full'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.actions.installApp}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.iosInstallTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.actions.close}
                  className="p-1 text-[#556761] hover:text-[#14211d] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#42544e] dark:text-[#b2c5be] leading-relaxed">
                {t.settingsSheet.iosInstallSteps}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] text-sm font-medium cursor-pointer"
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
