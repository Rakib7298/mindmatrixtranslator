import * as React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TranslatorApp } from './components/translator/TranslatorApp';
import { VoiceTranslator } from './components/voice/VoiceTranslator';
import { ImageTranslator } from './components/image/ImageTranslator';
import { ARTranslator } from './components/ar/ARTranslator';
import { ChatTranslator } from './components/chat/ChatTranslator';
import { CollaborativeTranslator } from './components/collaborative/CollaborativeTranslator';
import { Dashboard } from './components/admin/Dashboard';
import { Navigation } from './components/navigation/Navigation';
import { ThemeProvider } from './components/theme/ThemeProvider';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-background">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
          <Navigation />
          <Routes>
            <Route path="/" element={<TranslatorApp />} />
            <Route path="/voice" element={<VoiceTranslator />} />
            <Route path="/image" element={<ImageTranslator />} />
            <Route path="/ar" element={<ARTranslator />} />
            <Route path="/chat" element={<ChatTranslator />} />
            <Route path="/collaborate" element={<CollaborativeTranslator />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;