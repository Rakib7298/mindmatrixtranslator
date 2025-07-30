import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Mic, MicOff, Volume2, Download, AlertCircle } from 'lucide-react';
import { LanguageSelector } from '../translator/LanguageSelector';
import { motion } from 'framer-motion';

export function VoiceTranslator() {
  const [isRecording, setIsRecording] = React.useState(false);
  const [sourceLanguage, setSourceLanguage] = React.useState('auto');
  const [targetLanguage, setTargetLanguage] = React.useState('en');
  const [transcript, setTranscript] = React.useState('');
  const [translation, setTranslation] = React.useState('');
  const [audioLevel, setAudioLevel] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [isSupported, setIsSupported] = React.useState(false);

  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const speechRecognitionRef = React.useRef<any>(null);
  const audioContextRef = React.useRef<AudioContext | null>(null);

  React.useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      speechRecognitionRef.current = new SpeechRecognition();
      speechRecognitionRef.current.continuous = true;
      speechRecognitionRef.current.interimResults = true;
      
      speechRecognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript(finalTranscript);
          translateSpeech(finalTranscript);
        }
      };

      speechRecognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setError(`Speech recognition error: ${event.error}`);
        setIsRecording(false);
      };
    } else {
      setError('Speech recognition is not supported in this browser');
    }

    return () => {
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const translateSpeech = async (text: string) => {
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          sourceLanguage,
          targetLanguage,
        }),
      });
      
      const data = await response.json();
      setTranslation(data.translatedText);
      
      // Speak the translation
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(data.translatedText);
        utterance.lang = targetLanguage;
        speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Translation failed:', error);
      setError('Translation failed. Please try again.');
    }
  };

  const startRecording = async () => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser');
      return;
    }

    try {
      setIsRecording(true);
      setError(null);
      
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.start();
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      // Audio level monitoring
      audioContextRef.current = new AudioContext();
      const analyser = audioContextRef.current.createAnalyser();
      const microphone = audioContextRef.current.createMediaStreamSource(stream);
      microphone.connect(analyser);
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateAudioLevel = () => {
        if (isRecording && audioContextRef.current) {
          analyser.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(average / 255);
          requestAnimationFrame(updateAudioLevel);
        }
      };
      updateAudioLevel();
      
    } catch (error) {
      console.error('Failed to start recording:', error);
      setError('Failed to access microphone. Please allow microphone permissions.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    setAudioLevel(0);
    
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const speakTranslation = () => {
    if ('speechSynthesis' in window && translation) {
      const utterance = new SpeechSynthesisUtterance(translation);
      utterance.lang = targetLanguage === 'auto' ? 'en' : targetLanguage;
      speechSynthesis.speak(utterance);
    }
  };

  if (!isSupported) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-4">Voice Translator</h1>
          <p className="text-muted-foreground">Speak naturally and get instant voice translations</p>
        </div>

        <div className="neu-card rounded-3xl p-8">
          <div className="text-center py-12">
            <AlertCircle className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Speech Recognition Not Supported</h3>
            <p className="text-muted-foreground mb-4">
              Your browser doesn't support speech recognition. Please try using Chrome, Edge, or Safari.
            </p>
            <p className="text-sm text-muted-foreground">
              Voice translation requires Web Speech API support.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-4">Voice Translator</h1>
        <p className="text-muted-foreground">Speak naturally and get instant voice translations</p>
      </div>

      <div className="neu-card rounded-3xl p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LanguageSelector
            value={sourceLanguage}
            onChange={setSourceLanguage}
            label="Speak in"
            showAutoDetect={true}
          />
          <LanguageSelector
            value={targetLanguage}
            onChange={setTargetLanguage}
            label="Translate to"
            showAutoDetect={false}
          />
        </div>

        {/* Voice Recording Interface */}
        <div className="flex flex-col items-center space-y-6">
          <motion.div
            className="relative"
            animate={{ scale: isRecording ? 1.1 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <NeuButton
              onClick={isRecording ? stopRecording : startRecording}
              size="lg"
              variant={isRecording ? 'destructive' : 'primary'}
              className="w-24 h-24 rounded-full"
              disabled={!isSupported}
            >
              {isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
            </NeuButton>
            
            {isRecording && (
              <motion.div
                className="absolute inset-0 rounded-full border-4 border-primary"
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                style={{ opacity: audioLevel }}
              />
            )}
          </motion.div>

          <p className="text-sm text-muted-foreground">
            {isRecording ? 'Listening... Tap to stop' : 'Tap to start speaking'}
          </p>

          {/* Audio Level Indicator */}
          {isRecording && (
            <div className="flex items-center gap-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-primary rounded-full"
                  animate={{
                    height: audioLevel > i * 0.1 ? 20 : 4,
                  }}
                  transition={{ duration: 0.1 }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="neu-inset rounded-2xl p-4 border-destructive/30">
            <p className="text-sm text-destructive text-center">{error}</p>
          </div>
        )}

        {/* Transcript and Translation Display */}
        {transcript && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="neu-inset rounded-2xl p-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">You said:</h3>
              <p className="text-base">{transcript}</p>
            </div>
            
            {translation && (
              <div className="neu-inset rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-muted-foreground">Translation:</h3>
                  <NeuButton
                    onClick={speakTranslation}
                    size="sm"
                    variant="ghost"
                  >
                    <Volume2 className="h-4 w-4" />
                  </NeuButton>
                </div>
                <p className="text-base text-primary/90">{translation}</p>
              </div>
            )}
          </div>
        )}

        {/* Voice Controls */}
        {translation && (
          <div className="flex justify-center gap-4">
            <NeuButton onClick={speakTranslation} className="gap-2">
              <Volume2 className="h-4 w-4" />
              Replay
            </NeuButton>
            <NeuButton variant="ghost" className="gap-2">
              <Download className="h-4 w-4" />
              Save Audio
            </NeuButton>
          </div>
        )}
      </div>
    </div>
  );
}