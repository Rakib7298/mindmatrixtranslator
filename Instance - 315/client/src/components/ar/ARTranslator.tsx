import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Camera, Square, Play, Settings, AlertCircle } from 'lucide-react';
import { LanguageSelector } from '../translator/LanguageSelector';
import Tesseract from 'tesseract.js';
import { motion, AnimatePresence } from 'framer-motion';

interface DetectedText {
  id: string;
  text: string;
  translation: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function ARTranslator() {
  const [isActive, setIsActive] = React.useState(false);
  const [detectedTexts, setDetectedTexts] = React.useState<DetectedText[]>([]);
  const [sourceLanguage, setSourceLanguage] = React.useState('auto');
  const [targetLanguage, setTargetLanguage] = React.useState('en');
  const [confidence, setConfidence] = React.useState(70);
  const [error, setError] = React.useState<string | null>(null);
  const [hasCamera, setHasCamera] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  React.useEffect(() => {
    // Check if camera is available
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        setHasCamera(true);
        stream.getTracks().forEach(track => track.stop()); // Stop the test stream
      })
      .catch((error) => {
        console.error('Camera access denied:', error);
        setError('Camera access is required for AR translation');
        setHasCamera(false);
      });

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startARTranslation = async () => {
    if (!hasCamera) {
      setError('Camera access is required for AR translation');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsActive(true);
      setError(null);
      intervalRef.current = setInterval(captureAndProcess, 3000);
    } catch (error) {
      console.error('Failed to start camera:', error);
      setError('Failed to access camera. Please allow camera permissions.');
    }
  };

  const stopARTranslation = () => {
    setIsActive(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setDetectedTexts([]);
  };

  const captureAndProcess = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match video
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    // Draw current video frame to canvas
    ctx.drawImage(videoRef.current, 0, 0);

    try {
      // Convert canvas to blob for OCR
      canvas.toBlob(async (blob) => {
        if (!blob) return;

        try {
          const { data: { text, words } } = await Tesseract.recognize(blob, 'eng+ben+hin+ara', {
            logger: () => {}, // Silent processing for AR
          });

          if (text.trim() && words) {
            const textBlocks = words
              .filter(word => word.confidence > confidence)
              .map(word => ({
                text: word.text,
                bbox: word.bbox,
              }));

            // Group nearby words into sentences
            const sentences = groupWordsIntoSentences(textBlocks);
            
            // Translate each sentence
            const translatedSentences = await Promise.all(
              sentences.map(async (sentence) => {
                try {
                  const response = await fetch('/api/translate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      text: sentence.text,
                      sourceLanguage,
                      targetLanguage,
                    }),
                  });
                  
                  const data = await response.json();
                  return {
                    ...sentence,
                    translation: data.translatedText,
                    id: Math.random().toString(36).substr(2, 9),
                  };
                } catch (error) {
                  return {
                    ...sentence,
                    translation: sentence.text,
                    id: Math.random().toString(36).substr(2, 9),
                  };
                }
              })
            );

            setDetectedTexts(translatedSentences);
          }
        } catch (error) {
          console.error('OCR processing failed:', error);
        }
      }, 'image/jpeg', 0.8);
    } catch (error) {
      console.error('AR processing failed:', error);
    }
  };

  const groupWordsIntoSentences = (words: any[]) => {
    if (words.length === 0) return [];
    
    const sentences = [];
    let currentSentence = {
      text: words[0].text,
      x: words[0].bbox.x0,
      y: words[0].bbox.y0,
      width: words[0].bbox.x1 - words[0].bbox.x0,
      height: words[0].bbox.y1 - words[0].bbox.y0,
    };

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const prevWord = words[i - 1];
      
      // Check if words are on the same line (within 10px vertically)
      if (Math.abs(word.bbox.y0 - prevWord.bbox.y0) < 10) {
        currentSentence.text += ' ' + word.text;
        currentSentence.width = Math.max(currentSentence.x + currentSentence.width, word.bbox.x1) - currentSentence.x;
      } else {
        sentences.push(currentSentence);
        currentSentence = {
          text: word.text,
          x: word.bbox.x0,
          y: word.bbox.y0,
          width: word.bbox.x1 - word.bbox.x0,
          height: word.bbox.y1 - word.bbox.y0,
        };
      }
    }
    
    sentences.push(currentSentence);
    return sentences.filter(s => s.text.trim().length > 2);
  };

  if (!hasCamera) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-4">AR Translator</h1>
          <p className="text-muted-foreground">Real-time translation overlay for live camera view</p>
        </div>

        <div className="neu-card rounded-3xl p-8">
          <div className="text-center py-12">
            <AlertCircle className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Camera Access Required</h3>
            <p className="text-muted-foreground mb-4">
              AR translation requires camera access to detect and translate text in real-time.
            </p>
            <p className="text-sm text-muted-foreground">
              Please allow camera permissions and refresh the page to use this feature.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-4">AR Translator</h1>
        <p className="text-muted-foreground">Real-time translation overlay for live camera view</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Camera View */}
        <div className="lg:col-span-3 neu-card rounded-3xl p-6">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
            />
            
            <canvas
              ref={canvasRef}
              className="hidden"
            />
            
            {/* AR Overlay */}
            <AnimatePresence>
              {isActive && detectedTexts.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute glass-effect rounded-lg p-2 text-xs font-medium text-white shadow-lg border border-primary/30"
                  style={{
                    left: `${(item.x / 640) * 100}%`,
                    top: `${(item.y / 480) * 100}%`,
                    minWidth: `${Math.max((item.width / 640) * 100, 10)}%`,
                  }}
                >
                  <div className="bg-black/50 rounded px-2 py-1">
                    {item.translation}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Controls Overlay */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
              <NeuButton
                onClick={isActive ? stopARTranslation : startARTranslation}
                variant={isActive ? 'destructive' : 'primary'}
                size="lg"
                className="rounded-full"
              >
                {isActive ? <Square className="h-6 w-6" /> : <Play className="h-6 w-6" />}
              </NeuButton>
            </div>

            {/* Status Indicator */}
            {isActive && (
              <div className="absolute top-4 right-4">
                <div className="flex items-center gap-2 glass-effect rounded-full px-3 py-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-xs text-white font-medium">AR Active</span>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="absolute top-4 left-4 right-4">
                <div className="glass-effect rounded-lg p-3 border border-destructive/30">
                  <p className="text-xs text-white">{error}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        <div className="neu-card rounded-3xl p-6 space-y-6">
          <h2 className="text-xl font-semibold">AR Settings</h2>
          
          <div className="space-y-4">
            <LanguageSelector
              value={sourceLanguage}
              onChange={setSourceLanguage}
              label="From"
              showAutoDetect={true}
            />
            
            <LanguageSelector
              value={targetLanguage}
              onChange={setTargetLanguage}
              label="To"
              showAutoDetect={false}
            />

            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Detection Confidence: {confidence}%
              </label>
              <input
                type="range"
                min="50"
                max="95"
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="text-xs text-muted-foreground space-y-2">
              <p><strong>Tips:</strong></p>
              <ul className="list-disc list-inside space-y-1">
                <li>Hold camera steady for better text detection</li>
                <li>Ensure good lighting conditions</li>
                <li>Point camera at clear, readable text</li>
                <li>Works best with printed text</li>
              </ul>
            </div>
          </div>

          {/* Statistics */}
          {isActive && (
            <div className="neu-inset rounded-2xl p-4">
              <h3 className="text-sm font-medium mb-2">Session Stats</h3>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Texts detected: {detectedTexts.length}</p>
                <p>Processing: Real-time</p>
                <p>Status: {isActive ? 'Active' : 'Inactive'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}