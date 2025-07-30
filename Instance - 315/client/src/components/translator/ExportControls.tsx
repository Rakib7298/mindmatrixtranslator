import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { FileText, Download, FileImage } from 'lucide-react';
import { useExport } from '@/hooks/useExport';

interface ExportControlsProps {
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export function ExportControls({ sourceText, translatedText, sourceLanguage, targetLanguage }: ExportControlsProps) {
  const { exportAsPDF, exportAsDOCX, exportAsTXT } = useExport();
  const [isExporting, setIsExporting] = React.useState<string | null>(null);

  const handleExport = async (format: 'pdf' | 'docx' | 'txt') => {
    setIsExporting(format);
    try {
      switch (format) {
        case 'pdf':
          exportAsPDF(sourceText, translatedText, sourceLanguage, targetLanguage);
          break;
        case 'docx':
          await exportAsDOCX(sourceText, translatedText, sourceLanguage, targetLanguage);
          break;
        case 'txt':
          exportAsTXT(sourceText, translatedText, sourceLanguage, targetLanguage);
          break;
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Download className="h-4 w-4" />
        Export Translation
      </h3>
      <div className="flex flex-wrap gap-3">
        <NeuButton
          onClick={() => handleExport('pdf')}
          disabled={isExporting === 'pdf'}
          size="sm"
          className="min-w-[80px]"
        >
          <FileImage className="h-4 w-4" />
          {isExporting === 'pdf' ? 'Exporting...' : 'PDF'}
        </NeuButton>

        <NeuButton
          onClick={() => handleExport('docx')}
          disabled={isExporting === 'docx'}
          size="sm"
          className="min-w-[80px]"
        >
          <FileText className="h-4 w-4" />
          {isExporting === 'docx' ? 'Exporting...' : 'DOCX'}
        </NeuButton>

        <NeuButton
          onClick={() => handleExport('txt')}
          disabled={isExporting === 'txt'}
          size="sm"
          className="min-w-[80px]"
        >
          <FileText className="h-4 w-4" />
          {isExporting === 'txt' ? 'Exporting...' : 'TXT'}
        </NeuButton>
      </div>
    </div>
  );
}