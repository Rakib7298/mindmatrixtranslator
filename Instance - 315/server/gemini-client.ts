import { GoogleGenerativeAI } from '@google/generative-ai';

const systemGenAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export class GeminiTranslator {
  private systemModel = systemGenAI ? systemGenAI.getGenerativeModel({ model: 'gemini-pro' }) : null;

  // Create a temporary model instance with user's API key
  private createUserModel(apiKey: string) {
    try {
      const userGenAI = new GoogleGenerativeAI(apiKey);
      return userGenAI.getGenerativeModel({ model: 'gemini-pro' });
    } catch (error) {
      console.error('Failed to create user model:', error);
      return null;
    }
  }

  async translateText(text: string, sourceLanguage: string, targetLanguage: string, userApiKey?: string): Promise<string> {
    // Determine which model to use
    const model = userApiKey ? this.createUserModel(userApiKey) : this.systemModel;
    
    // If no model available, use fallback
    if (!model) {
      console.log('No API key available, using fallback translation');
      return this.fallbackTranslation(text, sourceLanguage, targetLanguage);
    }

    const sourceLangName = this.getLanguageName(sourceLanguage);
    const targetLangName = this.getLanguageName(targetLanguage);
    
    const prompt = `Translate the following text from ${sourceLangName} to ${targetLangName}. 
    Only provide the translation, no explanations or additional text.
    Maintain the original tone and context.
    
    Text to translate: "${text}"`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Translation error:', error);
      console.log('Falling back to simple translation due to API error');
      return this.fallbackTranslation(text, sourceLanguage, targetLanguage);
    }
  }

  async detectLanguage(text: string, userApiKey?: string): Promise<string> {
    // Determine which model to use
    const model = userApiKey ? this.createUserModel(userApiKey) : this.systemModel;
    
    if (!model) {
      return this.fallbackLanguageDetection(text);
    }

    const prompt = `Detect the language of the following text and respond with only the ISO 639-1 language code (like 'en', 'bn', 'hi', etc.). 
    If you cannot determine the language, respond with 'unknown'.
    
    Text: "${text}"`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim().toLowerCase();
    } catch (error) {
      console.error('Language detection error:', error);
      return this.fallbackLanguageDetection(text);
    }
  }

  async generateChatResponse(message: string, language: string, userApiKey?: string): Promise<string> {
    // Determine which model to use
    const model = userApiKey ? this.createUserModel(userApiKey) : this.systemModel;
    
    if (!model) {
      return this.fallbackChatResponse(message, language);
    }

    const languageName = this.getLanguageName(language);
    
    const prompt = `You are a helpful multilingual AI assistant. Respond to the following message in ${languageName}.
    Be conversational, helpful, and culturally appropriate. Keep responses concise but informative.
    
    User message: "${message}"`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Chat response error:', error);
      return this.fallbackChatResponse(message, language);
    }
  }

  async testApiKey(apiKey: string): Promise<boolean> {
    try {
      const model = this.createUserModel(apiKey);
      if (!model) return false;

      // Test with a simple translation
      const result = await model.generateContent('Translate "Hello" to Spanish. Only provide the translation.');
      const response = await result.response;
      const translation = response.text().trim();
      
      // Check if we got a reasonable response
      return translation.length > 0 && translation.toLowerCase().includes('hola');
    } catch (error) {
      console.error('API key test failed:', error);
      return false;
    }
  }

  async analyzeSentiment(text: string, userApiKey?: string): Promise<{ sentiment: string; confidence: number }> {
    const model = userApiKey ? this.createUserModel(userApiKey) : this.systemModel;
    
    if (!model) {
      return { sentiment: 'neutral', confidence: 0.5 };
    }

    const prompt = `Analyze the sentiment of the following text. Respond with a JSON object containing:
    - sentiment: one of "positive", "negative", "neutral"
    - confidence: a number between 0 and 1
    
    Text: "${text}"`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text().trim());
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return { sentiment: 'neutral', confidence: 0.5 };
    }
  }

  async improveTranslation(originalText: string, currentTranslation: string, targetLanguage: string, userApiKey?: string): Promise<string> {
    const model = userApiKey ? this.createUserModel(userApiKey) : this.systemModel;
    
    if (!model) {
      return currentTranslation;
    }

    const targetLangName = this.getLanguageName(targetLanguage);
    
    const prompt = `Improve the following translation to ${targetLangName}. Make it more natural, accurate, and culturally appropriate.
    
    Original text: "${originalText}"
    Current translation: "${currentTranslation}"
    
    Provide only the improved translation:`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Translation improvement error:', error);
      return currentTranslation;
    }
  }

  // Fallback translation methods for when Gemini API is not available
  private fallbackTranslation(text: string, sourceLanguage: string, targetLanguage: string): string {
    // Simple fallback - just return the original text with a note
    if (sourceLanguage === targetLanguage) {
      return text;
    }
    
    // Basic language-to-language mapping for demo purposes
    const basicTranslations: Record<string, Record<string, string>> = {
      'en': {
        'bn': 'হ্যালো ওয়ার্ল্ড (ডেমো অনুবাদ)',
        'hi': 'नमस्ते दुनिया (डेमो अनुवाद)',
        'es': 'Hola mundo (traducción demo)',
        'fr': 'Bonjour le monde (traduction démo)'
      },
      'bn': {
        'en': 'Hello World (Demo Translation)',
        'hi': 'नमस्ते दुनिया (डेमो अनुवाद)'
      },
      'hi': {
        'en': 'Hello World (Demo Translation)',
        'bn': 'হ্যালো ওয়ার্ল্ড (ডেমো অনুবাদ)'
      }
    };

    if (text.toLowerCase().includes('hello') || text.toLowerCase().includes('hi')) {
      return basicTranslations[sourceLanguage]?.[targetLanguage] || `[Demo Translation] ${text}`;
    }

    return `[Demo Translation - Add your Gemini API key in Settings for full functionality] ${text}`;
  }

  private fallbackLanguageDetection(text: string): string {
    // Simple language detection based on character patterns
    if (/[\u0980-\u09FF]/.test(text)) return 'bn'; // Bengali
    if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Hindi
    if (/[\u0600-\u06FF]/.test(text)) return 'ar'; // Arabic
    if (/[\u4e00-\u9fff]/.test(text)) return 'zh'; // Chinese
    if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return 'ja'; // Japanese
    if (/[\uAC00-\uD7AF]/.test(text)) return 'ko'; // Korean
    
    return 'en'; // Default to English
  }

  private fallbackChatResponse(message: string, language: string): string {
    const responses: Record<string, string> = {
      'en': 'Hello! I\'m a demo AI assistant. Please add your Gemini API key in Settings for enhanced AI features.',
      'bn': 'হ্যালো! আমি একটি ডেমো AI সহায়ক। উন্নত AI বৈশিষ্ট্যের জন্য অনুগ্রহ করে সেটিংসে আপনার Gemini API কী যোগ করুন।',
      'hi': 'नमस्ते! मैं एक डेमो AI असिस्टेंट हूं। उन्नत AI सुविधाओं के लिए कृपया सेटिंग्स में अपनी Gemini API कुंजी जोड़ें।',
      'es': 'Hola! Soy un asistente de demostración. Agregue su clave API de Gemini en Configuración para funciones mejoradas.',
      'fr': 'Bonjour! Je suis un assistant de démonstration. Ajoutez votre clé API Gemini dans les Paramètres pour des fonctionnalités améliorées.'
    };

    return responses[language] || responses['en'];
  }

  private getLanguageName(code: string): string {
    const languages: Record<string, string> = {
      'auto': 'Auto-detect',
      'en': 'English',
      'bn': 'Bengali',
      'hi': 'Hindi',
      'ur': 'Urdu',
      'ar': 'Arabic',
      'zh': 'Chinese',
      'ja': 'Japanese',
      'ko': 'Korean',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'it': 'Italian',
      'pt': 'Portuguese',
      'ru': 'Russian',
      'nl': 'Dutch',
      'sv': 'Swedish',
      'no': 'Norwegian',
      'da': 'Danish',
      'fi': 'Finnish',
      'pl': 'Polish',
      'tr': 'Turkish',
      'th': 'Thai',
      'vi': 'Vietnamese',
      'id': 'Indonesian',
      'ms': 'Malay',
      'tl': 'Filipino',
      'he': 'Hebrew',
      'fa': 'Persian',
      'sw': 'Swahili',
      'am': 'Amharic',
    };
    
    return languages[code] || code;
  }
}