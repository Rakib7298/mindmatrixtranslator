import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { X, Trash2, Clock, ArrowRight, Search } from 'lucide-react';
import { useTranslator } from './TranslatorContext';
import { languages } from './languageData';
import { cn } from '@/lib/utils';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HistoryPanel({ isOpen, onClose }: HistoryPanelProps) {
  const { history, clearHistory, removeFromHistory, setSourceText, setTranslatedText, setSourceLanguage, setTargetLanguage } = useTranslator();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredHistory = history.filter(item =>
    item.sourceText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.translatedText.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getLanguageName = (code: string) => {
    if (code === 'auto') return 'Auto Detect';
    const lang = languages.find(l => l.code === code);
    return lang ? lang.name : code;
  };

  const handleUseTranslation = (item: any) => {
    setSourceText(item.sourceText);
    setTranslatedText(item.translatedText);
    setSourceLanguage(item.sourceLanguage);
    setTargetLanguage(item.targetLanguage);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative neu-card rounded-3xl p-6 w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Clock className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold gradient-text">Translation History</h2>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <NeuButton
                onClick={clearHistory}
                variant="destructive"
                size="sm"
              >
                <Trash2 className="h-4 w-4" />
                Clear All
              </NeuButton>
            )}
            <NeuButton onClick={onClose} size="icon" variant="ghost">
              <X className="h-4 w-4" />
            </NeuButton>
          </div>
        </div>

        {history.length > 0 && (
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search translations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="neu-input w-full pl-10 pr-4 py-3 rounded-xl"
              />
            </div>
          </div>
        )}

        <div className="overflow-y-auto max-h-[calc(80vh-200px)]">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground">
                {history.length === 0 ? 'No translations yet' : 'No matching translations found'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHistory.map((item) => (
                <div key={item.id} className="neu-inset rounded-2xl p-4 group hover:bg-accent/5 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{getLanguageName(item.sourceLanguage)}</span>
                      <ArrowRight className="h-3 w-3" />
                      <span>{getLanguageName(item.targetLanguage)}</span>
                      <span className="text-xs opacity-60">
                        • {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <NeuButton
                        onClick={() => handleUseTranslation(item)}
                        size="sm"
                        variant="ghost"
                      >
                        Use
                      </NeuButton>
                      <NeuButton
                        onClick={() => removeFromHistory(item.id)}
                        size="sm"
                        variant="ghost"
                      >
                        <Trash2 className="h-3 w-3" />
                      </NeuButton>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Original</p>
                      <p className="text-sm line-clamp-3">{item.sourceText}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Translation</p>
                      <p className="text-sm line-clamp-3 text-primary/80">{item.translatedText}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}