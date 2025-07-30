import * as React from 'react';
import { useTranslationHistory } from '@/hooks/useTranslationHistory';
import { useApiKey } from '@/hooks/useApiKey';

interface TranslatorContextType {
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  isLoading: boolean;
  error: string | null;
  setSourceText: (text: string) => void;
  setSourceLanguage: (lang: string) => void;
  setTargetLanguage: (lang: string) => void;
  translate: () => Promise<void>;
  detectLanguage: () => Promise<void>;
  swapLanguages: () => void;
  history: any[];
  addToHistory: (item: any) => void;
  clearHistory: () => void;
  removeFromHistory: (id: string) => void;
}

const TranslatorContext = React.createContext<TranslatorContextType | undefined>(undefined);

export function useTranslator() {
  const context = React.useContext(TranslatorContext);
  if (!context) {
    throw new Error('useTranslator must be used within TranslatorProvider');
  }
  return context;
}

export function TranslatorProvider({ children }: { children: React.ReactNode }) {
  const [sourceText, setSourceText] = React.useState('');
  const [translatedText, setTranslatedText] = React.useState('');
  const [sourceLanguage, setSourceLanguage] = React.useState('auto');
  const [targetLanguage, setTargetLanguage] = React.useState('en');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  const { history, addToHistory, clearHistory, removeFromHistory } = useTranslationHistory();
  const { getActiveApiKey } = useApiKey();

  const translate = React.useCallback(async () => {
    if (!sourceText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const userApiKey = getActiveApiKey();
      const endpoint = userApiKey ? '/api/translate-with-key' : '/api/translate';
      
      const requestBody: any = {
        text: sourceText,
        sourceLanguage,
        targetLanguage,
      };

      if (userApiKey) {
        requestBody.apiKey = userApiKey;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      if (!response.ok) {
        throw new Error('Translation failed');
      }
      
      const data = await response.json();
      setTranslatedText(data.translatedText);
      
      // Add to history
      addToHistory({
        sourceText,
        translatedText: data.translatedText,
        sourceLanguage,
        targetLanguage,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setIsLoading(false);
    }
  }, [sourceText, sourceLanguage, targetLanguage, addToHistory, getActiveApiKey]);

  const detectLanguage = React.useCallback(async () => {
    if (!sourceText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const userApiKey = getActiveApiKey();
      const endpoint = userApiKey ? '/api/detect-language-with-key' : '/api/detect-language';
      
      const requestBody: any = {
        text: sourceText,
      };

      if (userApiKey) {
        requestBody.apiKey = userApiKey;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      if (!response.ok) {
        throw new Error('Language detection failed');
      }
      
      const data = await response.json();
      setSourceLanguage(data.detectedLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Language detection failed');
    } finally {
      setIsLoading(false);
    }
  }, [sourceText, getActiveApiKey]);

  const swapLanguages = React.useCallback(() => {
    if (sourceLanguage === 'auto') return;
    
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  }, [sourceLanguage, targetLanguage, sourceText, translatedText]);

  const value = {
    sourceText,
    translatedText,
    sourceLanguage,
    targetLanguage,
    isLoading,
    error,
    setSourceText,
    setSourceLanguage,
    setTargetLanguage,
    translate,
    detectLanguage,
    swapLanguages,
    history,
    addToHistory,
    clearHistory,
    removeFromHistory,
  };

  return (
    <TranslatorContext.Provider value={value}>
      {children}
    </TranslatorContext.Provider>
  );
}