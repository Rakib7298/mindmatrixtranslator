import * as React from 'react';

interface UserPreference {
  language: string;
  formality: 'formal' | 'informal' | 'auto';
  domain: 'general' | 'business' | 'academic' | 'casual';
  customPhrases: Record<string, string>;
}

interface PersonalizedSuggestion {
  originalText: string;
  improvedTranslation: string;
  reason: string;
  confidence: number;
}

export function usePersonalizedAI() {
  const [preferences, setPreferences] = React.useState<UserPreference>({
    language: 'en',
    formality: 'auto',
    domain: 'general',
    customPhrases: {},
  });

  const [suggestions, setSuggestions] = React.useState<PersonalizedSuggestion[]>([]);
  const [learningData, setLearningData] = React.useState<any[]>([]);

  React.useEffect(() => {
    // Load user preferences
    const savedPrefs = localStorage.getItem('user-preferences');
    if (savedPrefs) {
      try {
        setPreferences(JSON.parse(savedPrefs));
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    }

    // Load learning data
    const savedData = localStorage.getItem('ai-learning-data');
    if (savedData) {
      try {
        setLearningData(JSON.parse(savedData));
      } catch (error) {
        console.error('Failed to load learning data:', error);
      }
    }
  }, []);

  const updatePreferences = React.useCallback((newPrefs: Partial<UserPreference>) => {
    setPreferences(prev => {
      const updated = { ...prev, ...newPrefs };
      localStorage.setItem('user-preferences', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const learnFromInteraction = React.useCallback((data: {
    originalText: string;
    translation: string;
    userFeedback: 'positive' | 'negative';
    corrections?: string;
  }) => {
    const learningEntry = {
      ...data,
      timestamp: new Date(),
      context: {
        formality: preferences.formality,
        domain: preferences.domain,
      },
    };

    setLearningData(prev => {
      const updated = [...prev, learningEntry].slice(-1000); // Keep last 1000 entries
      localStorage.setItem('ai-learning-data', JSON.stringify(updated));
      return updated;
    });
  }, [preferences]);

  const getPersonalizedSuggestion = React.useCallback(async (text: string, currentTranslation: string) => {
    // Analyze user's historical preferences
    const userPatterns = learningData.filter(d => d.userFeedback === 'positive');
    
    // Mock AI suggestion based on user patterns
    const suggestion: PersonalizedSuggestion = {
      originalText: text,
      improvedTranslation: currentTranslation + ' (personalized)',
      reason: 'Based on your preference for formal tone in business contexts',
      confidence: 0.85,
    };

    setSuggestions(prev => [suggestion, ...prev.slice(0, 4)]); // Keep last 5 suggestions
    return suggestion;
  }, [learningData]);

  const addCustomPhrase = React.useCallback((original: string, custom: string) => {
    updatePreferences({
      customPhrases: {
        ...preferences.customPhrases,
        [original]: custom,
      },
    });
  }, [preferences, updatePreferences]);

  return {
    preferences,
    suggestions,
    updatePreferences,
    learnFromInteraction,
    getPersonalizedSuggestion,
    addCustomPhrase,
    learningData,
  };
}