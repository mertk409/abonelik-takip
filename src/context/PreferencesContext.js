// Kullanıcı tercihleri (Ayarlar ekranı). usePersistentState sayesinde telefonda saklanır.

import { createContext, useContext, useMemo } from 'react';
import usePersistentState from '../hooks/usePersistentState';

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [upcomingDays, setUpcomingDays] = usePersistentState('pref_upcoming_days', 7);
  const [showInactive, setShowInactive] = usePersistentState('pref_show_inactive', true);
  // Ödeme hatırlatma bildirimleri: açık mı, ödemeden kaç gün önce (0 = ödeme günü)
  const [remindersEnabled, setRemindersEnabled] = usePersistentState('pref_reminders_enabled', false);
  const [reminderDaysBefore, setReminderDaysBefore] = usePersistentState('pref_reminder_days', 1);

  const value = useMemo(
    () => ({
      upcomingDays,
      setUpcomingDays,
      showInactive,
      setShowInactive,
      remindersEnabled,
      setRemindersEnabled,
      reminderDaysBefore,
      setReminderDaysBefore,
    }),
    [
      upcomingDays,
      setUpcomingDays,
      showInactive,
      setShowInactive,
      remindersEnabled,
      setRemindersEnabled,
      reminderDaysBefore,
      setReminderDaysBefore,
    ]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences, PreferencesProvider içinde kullanılmalıdır.');
  return context;
}
