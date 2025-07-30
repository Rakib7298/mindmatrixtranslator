import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { setupStaticServing } from './static-serve.js';
import { GeminiTranslator } from './gemini-client.js';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const translator = new GeminiTranslator();

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Translation endpoint (system API key)
app.post('/api/translate', async (req: express.Request, res: express.Response) => {
  try {
    const { text, sourceLanguage, targetLanguage } = req.body;
    
    if (!text || !targetLanguage) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    console.log(`[System] Translating from ${sourceLanguage} to ${targetLanguage}:`, text.substring(0, 50));
    
    const translatedText = await translator.translateText(text, sourceLanguage, targetLanguage);
    
    console.log('[System] Translation completed:', translatedText.substring(0, 50));
    
    res.json({ translatedText });
  } catch (error) {
    console.error('Translation API error:', error);
    res.status(500).json({ error: 'Translation service temporarily unavailable' });
  }
});

// Translation endpoint with user API key
app.post('/api/translate-with-key', async (req: express.Request, res: express.Response) => {
  try {
    const { text, sourceLanguage, targetLanguage, apiKey } = req.body;
    
    if (!text || !targetLanguage || !apiKey) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    console.log(`[User API] Translating from ${sourceLanguage} to ${targetLanguage}:`, text.substring(0, 50));
    
    const translatedText = await translator.translateText(text, sourceLanguage, targetLanguage, apiKey);
    
    console.log('[User API] Translation completed:', translatedText.substring(0, 50));
    
    res.json({ translatedText });
  } catch (error) {
    console.error('Translation API error:', error);
    res.status(500).json({ error: 'Translation failed. Please check your API key.' });
  }
});

// Language detection endpoint (system API key)
app.post('/api/detect-language', async (req: express.Request, res: express.Response) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      res.status(400).json({ error: 'Text is required' });
      return;
    }

    console.log('[System] Detecting language for:', text.substring(0, 50));
    
    const detectedLanguage = await translator.detectLanguage(text);
    
    console.log('[System] Detected language:', detectedLanguage);
    
    res.json({ detectedLanguage });
  } catch (error) {
    console.error('Language detection API error:', error);
    res.status(500).json({ error: 'Language detection service temporarily unavailable' });
  }
});

// Language detection endpoint with user API key
app.post('/api/detect-language-with-key', async (req: express.Request, res: express.Response) => {
  try {
    const { text, apiKey } = req.body;
    
    if (!text || !apiKey) {
      res.status(400).json({ error: 'Text and API key are required' });
      return;
    }

    console.log('[User API] Detecting language for:', text.substring(0, 50));
    
    const detectedLanguage = await translator.detectLanguage(text, apiKey);
    
    console.log('[User API] Detected language:', detectedLanguage);
    
    res.json({ detectedLanguage });
  } catch (error) {
    console.error('Language detection API error:', error);
    res.status(500).json({ error: 'Language detection failed. Please check your API key.' });
  }
});

// API key testing endpoint
app.post('/api/test-api-key', async (req: express.Request, res: express.Response) => {
  try {
    const { apiKey, text, sourceLanguage, targetLanguage } = req.body;
    
    if (!apiKey) {
      res.status(400).json({ error: 'API key is required', success: false });
      return;
    }

    console.log('[API Test] Testing user API key');
    
    const isValid = await translator.testApiKey(apiKey);
    
    console.log('[API Test] Result:', isValid ? 'Valid' : 'Invalid');
    
    res.json({ 
      success: isValid,
      message: isValid ? 'API key is valid' : 'API key is invalid or expired'
    });
  } catch (error) {
    console.error('API key test error:', error);
    res.status(500).json({ error: 'Failed to test API key', success: false });
  }
});

// Chat AI endpoint (system API key)
app.post('/api/chat', async (req: express.Request, res: express.Response) => {
  try {
    const { message, language, apiKey } = req.body;
    
    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const keyType = apiKey ? '[User API]' : '[System]';
    console.log(`${keyType} Chat request:`, message.substring(0, 50));
    
    const response = await translator.generateChatResponse(message, language, apiKey);
    
    console.log(`${keyType} Chat response:`, response.substring(0, 50));
    
    res.json({ response });
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: 'Chat service temporarily unavailable' });
  }
});

// Analytics endpoints
app.get('/api/analytics/translations', (req: express.Request, res: express.Response) => {
  // Mock analytics data
  const data = {
    total: 48234,
    today: 1234,
    thisWeek: 8967,
    thisMonth: 23456,
    growth: 12.5
  };
  res.json(data);
});

app.get('/api/analytics/users', (req: express.Request, res: express.Response) => {
  // Mock user analytics
  const data = {
    active: 8934,
    new: 234,
    returning: 7890,
    growth: 8.2
  };
  res.json(data);
});

app.get('/api/analytics/languages', (req: express.Request, res: express.Response) => {
  // Mock language usage data
  const data = [
    { language: 'English', count: 16800, percentage: 35 },
    { language: 'Bengali', count: 12000, percentage: 25 },
    { language: 'Hindi', count: 7200, percentage: 15 },
    { language: 'Arabic', count: 5760, percentage: 12 },
    { language: 'Chinese', count: 3840, percentage: 8 },
    { language: 'Others', count: 2400, percentage: 5 },
  ];
  res.json(data);
});

// Health check endpoint
app.get('/api/health', (req: express.Request, res: express.Response) => {
  const geminiStatus = process.env.GEMINI_API_KEY ? 'Configured' : 'Not Configured (User API Keys Supported)';
  res.json({ 
    status: 'OK', 
    service: 'Mind Matrix Translator',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '2.1.0',
    geminiApi: geminiStatus,
    userApiSupport: true
  });
});

// Socket.IO for real-time collaboration
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join collaboration room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', socket.id);
  });

  // Handle document edits
  socket.on('document-edit', (data) => {
    socket.to(data.roomId).emit('document-updated', data);
  });

  // Handle translation suggestions
  socket.on('suggest-translation', (data) => {
    socket.to(data.roomId).emit('new-suggestion', data);
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    socket.to(data.roomId).emit('user-typing', { userId: socket.id, ...data });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Export a function to start the server
export async function startServer(port: number) {
  try {
    if (process.env.NODE_ENV === 'production') {
      setupStaticServing(app);
    }
    
    server.listen(port, () => {
      console.log(`Mind Matrix Translator Server running on port ${port}`);
      console.log(`System Gemini API: ${process.env.GEMINI_API_KEY ? 'Configured' : 'Not Configured'}`);
      console.log(`User API Key Support: Enabled`);
      console.log(`WebSocket server ready for real-time collaboration`);
      
      if (!process.env.GEMINI_API_KEY) {
        console.log('ℹ️  Note: Users can add their personal Gemini API keys in Settings for full functionality');
      }
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Start the server directly if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('Starting Mind Matrix Translator...');
  startServer(Number(process.env.PORT) || 3001);
}