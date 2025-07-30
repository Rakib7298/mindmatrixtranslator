import * as React from 'react';

interface OfflineTranslation {
  source: string;
  target: string;
  text: string;
  translation: string;
  timestamp: Date;
}

export function useOfflineTranslation() {
  const [offlineTranslations, setOfflineTranslations] = React.useState<OfflineTranslation[]>([]);
  const [isOffline, setIsOffline] = React.useState(!navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline translations from localStorage
    const saved = localStorage.getItem('offline-translations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setOfflineTranslations(parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
      } catch (error) {
        console.error('Failed to load offline translations:', error);
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const saveOfflineTranslation = React.useCallback((translation: Omit<OfflineTranslation, 'timestamp'>) => {
    const newTranslation: OfflineTranslation = {
      ...translation,
      timestamp: new Date(),
    };

    setOfflineTranslations(prev => {
      const updated = [newTranslation, ...prev.slice(0, 99)]; // Keep last 100
      localStorage.setItem('offline-translations', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const syncOfflineTranslations = React.useCallback(async () => {
    if (isOffline || offlineTranslations.length === 0) return;

    // Here you would sync with the server
    console.log('Syncing offline translations:', offlineTranslations.length);
    
    // Clear after successful sync
    setOfflineTranslations([]);
    localStorage.removeItem('offline-translations');
  }, [isOffline, offlineTranslations]);

  React.useEffect(() => {
    if (!isOffline) {
      syncOfflineTranslations();
    }
  }, [isOffline, syncOfflineTranslations]);

  return {
    isOffline,
    offlineTranslations,
    saveOfflineTranslation,
    syncOfflineTranslations,
  };
}