import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { BillRecord, Language, SystemHealth, UserPreferences } from '@/types/bill';

type ToastVariant = 'info' | 'success' | 'error';

interface ToastMessage {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface AppContextValue {
  bills: BillRecord[];
  loadingBills: boolean;
  refreshBills: () => Promise<void>;
  addOrUpdateBill: (bill: BillRecord) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  preferences: UserPreferences;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  health: SystemHealth | null;
  showToast: (message: string, variant?: ToastVariant) => void;
}

const DEFAULT_PREFS: UserPreferences = {
  id: 'default',
  displayName: 'Subhan Tariq',
  provider: 'LESCO',
  city: 'Lahore',
  meterRef: '14-11234-0892104',
  language: 'en',
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [bills, setBills] = useState<BillRecord[]>([]);
  const [loadingBills, setLoadingBills] = useState(true);
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFS);
  const [language, setLanguageState] = useState<Language>('en');
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshBills = async () => {
    try {
      setLoadingBills(true);
      const data = await api.listBills();
      setBills(data.bills);
    } catch (err) {
      console.error('Failed to fetch bills:', err);
    } finally {
      setLoadingBills(false);
    }
  };

  useEffect(() => {
    refreshBills();
    api
      .getHealth()
      .then((h) => setHealth(h))
      .catch((err) => console.error('Health check failed:', err));
    api
      .getSettings()
      .then((s) => {
        setPreferences(s.preferences);
        setLanguageState(s.preferences.language || 'en');
      })
      .catch((err) => console.error('Settings load failed:', err));
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    setPreferences((prev) => ({ ...prev, language: lang }));
    api.saveSettings({ language: lang }).catch(() => {});
  };

  const updatePreferences = async (prefs: Partial<UserPreferences>) => {
    const res = await api.saveSettings(prefs);
    setPreferences(res.preferences);
    if (res.preferences.language) {
      setLanguageState(res.preferences.language);
    }
    showToast('Household preferences updated.', 'success');
  };

  const addOrUpdateBill = (bill: BillRecord) => {
    setBills((prev) => [bill, ...prev.filter((b) => b.id !== bill.id)]);
  };

  return (
    <AppContext.Provider
      value={{
        bills,
        loadingBills,
        refreshBills,
        addOrUpdateBill,
        language,
        setLanguage,
        preferences,
        updatePreferences,
        health,
        showToast,
      }}
    >
      {children}
      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto rounded-md border px-4 py-3 shadow-[0_8px_24px_rgba(16,27,53,0.12)] font-body text-body-sm flex items-center gap-2.5',
              t.variant === 'success'
                ? 'bg-card-bg border-success/40 text-text-primary'
                : t.variant === 'error'
                  ? 'bg-danger-soft border-danger/40 text-on-danger-soft'
                  : 'bg-primary-navy border-primary-navy text-on-primary-navy'
            )}
          >
            <span
              className={cn(
                'material-symbols-outlined text-[18px] shrink-0',
                t.variant === 'success'
                  ? 'text-success'
                  : t.variant === 'error'
                    ? 'text-danger'
                    : 'text-electric-blue'
              )}
              aria-hidden="true"
            >
              {t.variant === 'success' ? 'check_circle' : t.variant === 'error' ? 'error' : 'info'}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
