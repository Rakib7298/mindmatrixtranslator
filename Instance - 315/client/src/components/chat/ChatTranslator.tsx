import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Send, Bot, User, Languages, Copy, Volume2 } from 'lucide-react';
import { LanguageSelector } from '../translator/LanguageSelector';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  text: string;
  translation?: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  language: string;
}

export function ChatTranslator() {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [inputText, setInputText] = React.useState('');
  const [userLanguage, setUserLanguage] = React.useState('en');
  const [aiLanguage, setAiLanguage] = React.useState('bn');
  const [isTyping, setIsTyping] = React.useState(false);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
      language: userLanguage,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      // Translate user message to AI language
      const translatedUserMessage = await translateText(inputText, userLanguage, aiLanguage);
      
      // Generate AI response
      const aiResponse = await generateAIResponse(translatedUserMessage);
      
      // Translate AI response back to user language
      const translatedAIResponse = await translateText(aiResponse, aiLanguage, userLanguage);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        translation: translatedAIResponse,
        sender: 'ai',
        timestamp: new Date(),
        language: aiLanguage,
      };

      setMessages(prev => [...prev, { ...userMessage, translation: translatedUserMessage }, aiMessage]);
    } catch (error) {
      console.error('Chat translation failed:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const translateText = async (text: string, from: string, to: string): Promise<string> => {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        sourceLanguage: from,
        targetLanguage: to,
      }),
    });
    
    const data = await response.json();
    return data.translatedText;
  };

  const generateAIResponse = async (translatedMessage: string): Promise<string> => {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: translatedMessage,
        language: aiLanguage,
      }),
    });
    
    const data = await response.json();
    return data.response;
  };

  const copyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const speakMessage = (text: string, language: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      speechSynthesis.speak(utterance);
    }
  };

  const handleKeyPress = (e: React.KeyEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-4">AI Chat Translator</h1>
        <p className="text-muted-foreground">Multilingual conversations with AI assistant</p>
      </div>

      <div className="neu-card rounded-3xl p-6 h-[600px] flex flex-col">
        {/* Language Selection */}
        <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-border/30">
          <LanguageSelector
            value={userLanguage}
            onChange={setUserLanguage}
            label="Your Language"
            showAutoDetect={false}
          />
          <LanguageSelector
            value={aiLanguage}
            onChange={setAiLanguage}
            label="AI Language"
            showAutoDetect={false}
          />
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-6">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
                  <div className="flex items-start gap-3">
                    {message.sender === 'ai' && (
                      <div className="neu-card p-2 rounded-full">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    
                    <div className="flex-1 space-y-2">
                      {/* Original Message */}
                      <div className={`neu-inset rounded-2xl p-4 ${
                        message.sender === 'user' ? 'bg-primary/10' : 'bg-secondary/50'
                      }`}>
                        <div className="flex items-start justify-between">
                          <p className="text-sm leading-relaxed">{message.text}</p>
                          <div className="flex gap-1 ml-2">
                            <NeuButton
                              onClick={() => copyMessage(message.text)}
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                            >
                              <Copy className="h-3 w-3" />
                            </NeuButton>
                            <NeuButton
                              onClick={() => speakMessage(message.text, message.language)}
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                            >
                              <Volume2 className="h-3 w-3" />
                            </NeuButton>
                          </div>
                        </div>
                      </div>

                      {/* Translation */}
                      {message.translation && (
                        <div className="neu-inset rounded-2xl p-4 bg-muted/30">
                          <div className="flex items-center gap-2 mb-2">
                            <Languages className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Translation</span>
                          </div>
                          <p className="text-sm text-primary/80">{message.translation}</p>
                        </div>
                      )}
                    </div>

                    {message.sender === 'user' && (
                      <div className="neu-card p-2 rounded-full">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="flex items-center gap-3">
                <div className="neu-card p-2 rounded-full">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div className="neu-inset rounded-2xl p-4">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-primary rounded-full"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-3">
          <div className="flex-1 neu-inset rounded-2xl p-3">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="w-full bg-transparent resize-none outline-none placeholder:text-muted-foreground/60"
              rows={2}
            />
          </div>
          <NeuButton
            onClick={sendMessage}
            disabled={!inputText.trim() || isTyping}
            variant="primary"
            size="icon"
            className="h-auto"
          >
            <Send className="h-5 w-5" />
          </NeuButton>
        </div>
      </div>
    </div>
  );
}