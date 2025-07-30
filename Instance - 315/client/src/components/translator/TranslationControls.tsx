import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { ArrowLeftRight, Languages, Zap, Copy, Volume2, History, Sparkles } from 'lucide-react';
import { useTranslator } from './TranslatorContext';

interface TranslationControlsProps {
  onShowHistory: () => void;
}

export function TranslationControls({ onShowHistory }: TranslationControlsProps) {
  const { 
    translate, 
    detectLanguage, 
    swapLanguages, 
    isLoading, 
    sourceText, 
    translatedText,
    sourceLanguage 
  } = useTranslator();

  const [copySuccess, setCopySuccess] = React.useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleSpeak = (text: string, lang: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'auto' ? 'en' : lang;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 mt-8 pt-6 border-t border-border/30">
      <NeuButton
        onClick={translate}
        disabled={!sourceText.trim() || isLoading}
        variant="primary"
        size="lg"
        className="min-w-[140px]"
      >
        {isLoading ? (
          <>
            <Sparkles className="h-4 w-4 animate-pulse" />
            Translating...
          </>
        ) : (
          <>
            <Zap className="h-4 w-4" />
            Translate
          </>
        )}
      </NeuButton>

      <NeuButton
        onClick={detectLanguage}
        disabled={!sourceText.trim() || isLoading}
        className="min-w-[120px]"
      >
        <Languages className="h-4 w-4" />
        Detect
      </NeuButton>

      <NeuButton
        onClick={swapLanguages}
        disabled={sourceLanguage === 'auto' || isLoading}
        size="icon"
      >
        <ArrowLeftRight className="h-4 w-4" />
      </NeuButton>

      <NeuButton
        onClick={onShowHistory}
        variant="ghost"
        size="icon"
      >
        <History className="h-4 w-4" />
      </NeuButton>

      {translatedText && (
        <>
          <NeuButton
            onClick={() => handleCopy(translatedText)}
            size="icon"
            className="relative"
          >
            <Copy className="h-4 w-4" />
            {copySuccess && (
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                Copied!
              </div>
            )}
          </NeuButton>

          <NeuButton
            onClick={() => handleSpeak(translatedText, 'en')}
            size="icon"
          >
            <Volume2 className="h-4 w-4" />
          </NeuButton>
        </>
      )}
    </div>
  );
}