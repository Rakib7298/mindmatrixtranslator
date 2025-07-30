import * as React from 'react';
import { Globe, Zap, Sparkles, Settings } from 'lucide-react';
import { NeuButton } from '@/components/ui/neu-button';
import { useApiKey } from '@/hooks/useApiKey';
import { SettingsPanel } from '../settings/SettingsPanel';

export function TranslatorHeader() {
  const { isUsingUserKey, apiKeyStatus } = useApiKey();
  const [showSettings, setShowSettings] = React.useState(false);

  const getApiStatus = () => {
    if (isUsingUserKey && apiKeyStatus === 'valid') {
      return { text: 'Powered by Your Gemini API', color: 'text-green-500' };
    }
    return { text: 'Demo Mode - Add API Key for Full Features', color: 'text-orange-500' };
  };

  const status = getApiStatus();

  return (
    <>
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="neu-card p-4 rounded-2xl">
            <Globe className="h-10 w-10 text-primary" />
          </div>
          <div className="flex flex-col items-center">
            <h1 className="text-5xl font-bold gradient-text mb-2">
              Mind Matrix Translator
            </h1>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary/80" />
              <span className={`text-sm font-medium ${status.color}`}>
                {status.text}
              </span>
              <Sparkles className="h-4 w-4 text-primary/80" />
            </div>
            {!isUsingUserKey && (
              <NeuButton 
                onClick={() => setShowSettings(true)}
                size="sm"
                variant="ghost"
                className="gap-2 text-xs"
              >
                <Settings className="h-3 w-3" />
                Add API Key
              </NeuButton>
            )}
          </div>
          <div className="neu-card p-4 rounded-2xl">
            <Zap className="h-10 w-10 text-primary" />
          </div>
        </div>
        <div className="max-w-3xl mx-auto glass-effect rounded-2xl p-6">
          <p className="text-lg text-muted-foreground leading-relaxed">
            Break language barriers with AI-powered translation. Experience seamless communication 
            across 100+ languages including Bengali, powered by Google's advanced Gemini AI technology 
            with beautiful dark neumorphism design.
          </p>
          {!isUsingUserKey && (
            <p className="text-sm text-muted-foreground mt-3 opacity-80">
              Currently in demo mode. Add your personal Gemini API key for enhanced accuracy and unlimited translations.
            </p>
          )}
        </div>
      </div>

      <SettingsPanel 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
      />
    </>
  );
}