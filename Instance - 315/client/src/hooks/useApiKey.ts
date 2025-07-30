import * as React from 'react';

type ApiKeyStatus = 'none' | 'valid' | 'invalid' | 'testing';

export function useApiKey() {
  const [userApiKey, setUserApiKeyState] = React.useState<string | null>(null);
  const [apiKeyStatus, setApiKeyStatus] = React.useState<ApiKeyStatus>('none');

  React.useEffect(() => {
    // Load API key from localStorage on mount
    const savedKey = localStorage.getItem('gemini-api-key');
    if (savedKey) {
      setUserApiKeyState(savedKey);
      setApiKeyStatus('valid'); // Assume valid until tested
    }
  }, []);

  const setUserApiKey = React.useCallback((key: string) => {
    localStorage.setItem('gemini-api-key', key);
    setUserApiKeyState(key);
    setApiKeyStatus('valid');
  }, []);

  const clearUserApiKey = React.useCallback(() => {
    localStorage.removeItem('gemini-api-key');
    setUserApiKeyState(null);
    setApiKeyStatus('none');
  }, []);

  const testApiKey = React.useCallback(async (key: string): Promise<boolean> => {
    setApiKeyStatus('testing');
    
    try {
      // Test the API key by making a simple translation request
      const response = await fetch('/api/test-api-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: key,
          text: 'Hello',
          sourceLanguage: 'en',
          targetLanguage: 'es'
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        setApiKeyStatus('valid');
        return true;
      } else {
        setApiKeyStatus('invalid');
        return false;
      }
    } catch (error) {
      console.error('API key test failed:', error);
      setApiKeyStatus('invalid');
      return false;
    }
  }, []);

  const isUsingUserKey = React.useMemo(() => {
    return userApiKey !== null && apiKeyStatus === 'valid';
  }, [userApiKey, apiKeyStatus]);

  const getActiveApiKey = React.useCallback(() => {
    return isUsingUserKey ? userApiKey : null;
  }, [isUsingUserKey, userApiKey]);

  return {
    userApiKey,
    isUsingUserKey,
    apiKeyStatus,
    setUserApiKey,
    clearUserApiKey,
    testApiKey,
    getActiveApiKey,
  };
}