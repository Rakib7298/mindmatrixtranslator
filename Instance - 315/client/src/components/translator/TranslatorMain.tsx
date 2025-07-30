import * as React from 'react';
import { LanguageSelector } from './LanguageSelector';
import { TextArea } from './TextArea';
import { TranslationControls } from './TranslationControls';
import { ExportControls } from './ExportControls';
import { HistoryPanel } from './HistoryPanel';
import { useTranslator } from './TranslatorContext';

export function TranslatorMain() {
  const {
    sourceText,
    translatedText,
    sourceLanguage,
    targetLanguage,
    isLoading,
    error,
    setSourceText,
    setSourceLanguage,
    setTargetLanguage,
  } = useTranslator();

  const [showHistory, setShowHistory] = React.useState(false);

  return (
    <div className="space-y-8">
      <div className="neu-card rounded-3xl p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <LanguageSelector
              value={sourceLanguage}
              onChange={setSourceLanguage}
              label="From"
              showAutoDetect={true}
            />
            <TextArea
              value={sourceText}
              onChange={setSourceText}
              placeholder="Enter text to translate..."
              className="min-h-[250px]"
            />
          </div>
          
          <div className="space-y-6">
            <LanguageSelector
              value={targetLanguage}
              onChange={setTargetLanguage}
              label="To"
              showAutoDetect={false}
            />
            <TextArea
              value={translatedText}
              onChange={() => {}}
              placeholder="Translation will appear here..."
              className="min-h-[250px]"
              readOnly={true}
              isLoading={isLoading}
            />
          </div>
        </div>
        
        <TranslationControls onShowHistory={() => setShowHistory(true)} />
        
        {translatedText && (
          <div className="mt-8 pt-6 border-t border-border/50">
            <ExportControls 
              sourceText={sourceText}
              translatedText={translatedText}
              sourceLanguage={sourceLanguage}
              targetLanguage={targetLanguage}
            />
          </div>
        )}
        
        {error && (
          <div className="mt-6 neu-inset rounded-xl p-4 border-destructive/30">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}
      </div>
      
      <HistoryPanel 
        isOpen={showHistory} 
        onClose={() => setShowHistory(false)} 
      />
    </div>
  );
}