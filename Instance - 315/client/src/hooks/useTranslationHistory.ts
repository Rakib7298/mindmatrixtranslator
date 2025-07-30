import * as React from 'react';

export interface HistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: Date;
}

export function useTranslationHistory() {
  const [history, setHistory] = React.useState<HistoryItem[]>([]);

  React.useEffect(() => {
    const savedHistory = localStorage.getItem('translation-history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setHistory(parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
      } catch (error) {
        console.error('Failed to parse translation history:', error);
      }
    }
  }, []);

  const addToHistory = React.useCallback((item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Date.now().toString(),
      timestamp: new Date(),
    };

    setHistory(prev => {
      const updated = [newItem, ...prev.slice(0, 49)]; // Keep only last 50 items
      localStorage.setItem('translation-history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = React.useCallback(() => {
    setHistory([]);
    localStorage.removeItem('translation-history');
  }, []);

  const removeFromHistory = React.useCallback((id: string) => {
    setHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('translation-history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return {
    history,
    addToHistory,
    clearHistory,
    removeFromHistory,
  };
}