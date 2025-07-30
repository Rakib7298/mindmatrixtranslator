import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Camera, Upload, FileImage, Download, Scan } from 'lucide-react';
import { LanguageSelector } from '../translator/LanguageSelector';
import Tesseract from 'tesseract.js';
import { motion } from 'framer-motion';

export function ImageTranslator() {
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [extractedText, setExtractedText] = React.useState('');
  const [translatedText, setTranslatedText] = React.useState('');
  const [sourceLanguage, setSourceLanguage] = React.useState('auto');
  const [targetLanguage, setTargetLanguage] = React.useState('en');
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        processImage(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (file: File) => {
    setIsProcessing(true);
    setProgress(0);
    setExtractedText('');
    setTranslatedText('');

    try {
      const { data: { text } } = await Tesseract.recognize(file, 'eng+ben+hin+ara+chi_sim+jpn+kor+spa+fra+deu', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        }
      });

      setExtractedText(text.trim());
      
      if (text.trim()) {
        await translateExtractedText(text.trim());
      }
    } catch (error) {
      console.error('OCR processing failed:', error);
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const translateExtractedText = async (text: string) => {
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
      setTranslatedText(data.translatedText);
    } catch (error) {
      console.error('Translation failed:', error);
    }
  };

  const captureFromCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      video.onloadedmetadata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const reader = new FileReader();
            reader.onload = (e) => {
              setSelectedImage(e.target?.result as string);
              processImage(blob as File);
            };
            reader.readAsDataURL(blob);
          }
        });

        stream.getTracks().forEach(track => track.stop());
      };
    } catch (error) {
      console.error('Camera access failed:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-4">Image Translator</h1>
        <p className="text-muted-foreground">Extract and translate text from images using OCR technology</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Upload Section */}
        <div className="neu-card rounded-3xl p-6">
          <h2 className="text-xl font-semibold mb-6">Upload or Capture Image</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <NeuButton
                onClick={() => fileInputRef.current?.click()}
                className="h-12 gap-2"
                variant="primary"
              >
                <Upload className="h-5 w-5" />
                Upload Image
              </NeuButton>
              
              <NeuButton
                onClick={captureFromCamera}
                className="h-12 gap-2"
              >
                <Camera className="h-5 w-5" />
                Take Photo
              </NeuButton>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Image Preview */}
            {selectedImage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="neu-inset rounded-2xl p-4"
              >
                <img
                  src={selectedImage}
                  alt="Selected"
                  className="w-full h-64 object-contain rounded-xl"
                />
              </motion.div>
            )}

            {/* Processing Status */}
            {isProcessing && (
              <div className="neu-inset rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Scan className="h-5 w-5 text-primary animate-spin" />
                  <span className="font-medium">Processing Image...</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <motion.div
                    className="bg-primary h-2 rounded-full"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2">{progress}% complete</p>
              </div>
            )}
          </div>
        </div>

        {/* Translation Section */}
        <div className="neu-card rounded-3xl p-6">
          <h2 className="text-xl font-semibold mb-6">Translation Settings</h2>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4">
              <LanguageSelector
                value={sourceLanguage}
                onChange={setSourceLanguage}
                label="Detected Language"
                showAutoDetect={true}
              />
              <LanguageSelector
                value={targetLanguage}
                onChange={setTargetLanguage}
                label="Translate to"
                showAutoDetect={false}
              />
            </div>

            {/* Extracted Text */}
            {extractedText && (
              <div className="neu-inset rounded-2xl p-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Extracted Text:</h3>
                <p className="text-sm leading-relaxed">{extractedText}</p>
              </div>
            )}

            {/* Translated Text */}
            {translatedText && (
              <div className="neu-inset rounded-2xl p-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Translation:</h3>
                <p className="text-sm leading-relaxed text-primary/90">{translatedText}</p>
              </div>
            )}

            {/* Action Buttons */}
            {extractedText && (
              <div className="flex gap-3">
                <NeuButton
                  onClick={() => translateExtractedText(extractedText)}
                  variant="primary"
                  className="flex-1 gap-2"
                >
                  <FileImage className="h-4 w-4" />
                  Translate
                </NeuButton>
                
                {translatedText && (
                  <NeuButton variant="ghost" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                  </NeuButton>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Supported Formats */}
      <div className="mt-8 neu-card rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-4">Supported Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
          <div>
            <strong>File Formats:</strong>
            <p>JPG, PNG, WebP, PDF, GIF</p>
          </div>
          <div>
            <strong>Languages:</strong>
            <p>100+ languages including Bengali, Hindi, Arabic, Chinese</p>
          </div>
          <div>
            <strong>Text Types:</strong>
            <p>Printed text, handwriting, signs, menus</p>
          </div>
        </div>
      </div>
    </div>
  );
}