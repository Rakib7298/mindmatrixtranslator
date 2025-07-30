import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Key, Eye, EyeOff, Check, X, AlertCircle, ExternalLink } from 'lucide-react';
import { useApiKey } from '@/hooks/useApiKey';

export function ApiKeySettings() {
  const { 
    userApiKey, 
    isUsingUserKey, 
    setUserApiKey, 
    clearUserApiKey, 
    testApiKey,
    apiKeyStatus 
  } = useApiKey();
  
  const [inputKey, setInputKey] = React.useState('');
  const [showKey, setShowKey] = React.useState(false);
  const [isTesting, setIsTesting] = React.useState(false);

  React.useEffect(() => {
    setInputKey(userApiKey || '');
  }, [userApiKey]);

  const handleSaveKey = async () => {
    if (!inputKey.trim()) return;
    
    setIsTesting(true);
    const isValid = await testApiKey(inputKey.trim());
    
    if (isValid) {
      setUserApiKey(inputKey.trim());
    }
    setIsTesting(false);
  };

  const handleClearKey = () => {
    clearUserApiKey();
    setInputKey('');
  };

  const getStatusIcon = () => {
    switch (apiKeyStatus) {
      case 'valid':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'invalid':
        return <X className="h-4 w-4 text-red-500" />;
      case 'testing':
        return <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
      default:
        return <Key className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    switch (apiKeyStatus) {
      case 'valid':
        return 'API key is valid and active';
      case 'invalid':
        return 'API key is invalid or expired';
      case 'testing':
        return 'Testing API key...';
      default:
        return isUsingUserKey ? 'Using your personal API key' : 'Using system fallback mode';
    }
  };

  return (
    <div className="neu-card rounded-3xl p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Key className="h-6 w-6 text-primary" />
        <h2 className="text-xl font-semibold">Gemini API Settings</h2>
      </div>

      {/* Current Status */}
      <div className="neu-inset rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-2">
          {getStatusIcon()}
          <span className="text-sm font-medium">API Status</span>
        </div>
        <p className="text-sm text-muted-foreground">{getStatusText()}</p>
      </div>

      {/* API Key Input */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="apiKey" className="text-sm font-medium text-muted-foreground">
            Your Personal Gemini API Key
          </Label>
          <div className="mt-2 relative">
            <Input
              id="apiKey"
              type={showKey ? 'text' : 'password'}
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="Enter your Gemini API key"
              className="neu-input pr-12"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex gap-3">
          <NeuButton
            onClick={handleSaveKey}
            disabled={!inputKey.trim() || isTesting || inputKey === userApiKey}
            variant="primary"
            className="flex-1"
          >
            {isTesting ? 'Testing...' : 'Save & Test'}
          </NeuButton>
          
          {userApiKey && (
            <NeuButton
              onClick={handleClearKey}
              variant="destructive"
              className="flex-1"
            >
              Clear Key
            </NeuButton>
          )}
        </div>
      </div>

      {/* Information */}
      <div className="neu-inset rounded-2xl p-4 space-y-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong>Personal API Key Benefits:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Full access to advanced AI translation features</li>
              <li>Higher translation accuracy and context awareness</li>
              <li>Support for all language combinations</li>
              <li>Faster response times</li>
              <li>No usage limitations</li>
            </ul>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Get your free API key:</span>
          <a
            href="https://makersuite.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-primary/80 flex items-center gap-1"
          >
            Google AI Studio
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="text-xs text-muted-foreground space-y-2">
        <p><strong>Privacy & Security:</strong></p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Your API key is stored locally in your browser only</li>
          <li>Keys are never sent to our servers or shared with third parties</li>
          <li>You can clear your key anytime to return to fallback mode</li>
          <li>All translations using your key are processed directly by Google</li>
        </ul>
      </div>
    </div>
  );
}