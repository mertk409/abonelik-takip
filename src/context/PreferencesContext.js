// Kullanıcı tercihleri (Ayarlar ekranı). usePersistentState sayesinde telefonda saklanır.

import { createContext, useContext, useMemo } from 'react';
import usePersistentState from '../hooks/usePersistentState';

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [upcomingDays, setUpcomingDays] = usePersistentState('pref_upcoming_days', 7);
  const [showInactive, setShowInactive] = usePersistentState('pref_show_inactive', true);

  const value = useMemo(
    () => ({ upcomingDays, setUpcomingDays, showInactive, setShowInactive }),
    [upcomingDays, setUpcomingDays, showInactive, setShowInactive]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences, PreferencesProvider içinde kullanılmalıdır.');
  return context;
}
