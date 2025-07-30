import * as React from 'react';
import { Label } from '@/components/ui/label';
import { languages } from './languageData';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  showAutoDetect?: boolean;
}

export function LanguageSelector({ value, onChange, label, showAutoDetect = false }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  
  const selectedLanguage = languages.find(lang => lang.code === value);
  const displayValue = value === 'auto' ? '🔍 Auto Detect' : 
    selectedLanguage ? `${selectedLanguage.flag} ${selectedLanguage.name}` : value;

  const filteredLanguages = languages.filter(lang =>
    lang.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (langCode: string) => {
    onChange(langCode);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="neu-button w-full px-4 py-3 rounded-xl flex items-center justify-between text-left"
        >
          <span className="truncate">{displayValue}</span>
          <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
        </button>
        
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 neu-card rounded-xl border z-50 max-h-64 overflow-hidden">
            <div className="p-3 border-b border-border/30">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search languages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="neu-input w-full pl-10 pr-4 py-2 rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="overflow-y-auto max-h-48">
              {showAutoDetect && (
                <button
                  onClick={() => handleSelect('auto')}
                  className={cn(
                    "w-full px-4 py-3 text-left hover:bg-accent/20 transition-colors",
                    value === 'auto' && "bg-primary/20"
                  )}
                >
                  🔍 Auto Detect
                </button>
              )}
              {filteredLanguages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={cn(
                    "w-full px-4 py-3 text-left hover:bg-accent/20 transition-colors",
                    value === lang.code && "bg-primary/20"
                  )}
                >
                  {lang.flag} {lang.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}