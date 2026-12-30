import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import { useLiveSync } from '../hooks/useLiveSync';

const SettingsContext = createContext({
  settings: null,
  loading: true,
  refreshSettings: async () => {},
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await publicApi.getSettings();
      setSettings(data);
    } catch (err) {
      console.error('Failed to load site settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Instantly update logo, navbar, footer, contacts, socials, and service dropdown
  useLiveSync(['settings', 'services'], refreshSettings);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
