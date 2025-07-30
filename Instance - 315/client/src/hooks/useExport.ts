import * as React from 'react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';

export function useExport() {
  const exportAsPDF = React.useCallback((sourceText: string, translatedText: string, sourceLanguage: string, targetLanguage: string) => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text('Mind Matrix Translator', 20, 30);
    
    // Add translation details
    doc.setFontSize(12);
    doc.text(`From: ${sourceLanguage} to ${targetLanguage}`, 20, 50);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 60);
    
    // Add source text
    doc.setFontSize(14);
    doc.text('Original Text:', 20, 80);
    doc.setFontSize(12);
    const sourceLines = doc.splitTextToSize(sourceText, 170);
    doc.text(sourceLines, 20, 90);
    
    // Add translated text
    const translatedY = 90 + (sourceLines.length * 6) + 20;
    doc.setFontSize(14);
    doc.text('Translation:', 20, translatedY);
    doc.setFontSize(12);
    const translatedLines = doc.splitTextToSize(translatedText, 170);
    doc.text(translatedLines, 20, translatedY + 10);
    
    doc.save('translation.pdf');
  }, []);

  const exportAsDOCX = React.useCallback(async (sourceText: string, translatedText: string, sourceLanguage: string, targetLanguage: string) => {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: 'Mind Matrix Translator',
                bold: true,
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `From: ${sourceLanguage} to ${targetLanguage}`,
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Date: ${new Date().toLocaleDateString()}`,
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Original Text:',
                bold: true,
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: sourceText,
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Translation:',
                bold: true,
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: translatedText,
                size: 24,
              }),
            ],
          }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, 'translation.docx');
  }, []);

  const exportAsTXT = React.useCallback((sourceText: string, translatedText: string, sourceLanguage: string, targetLanguage: string) => {
    const content = `Mind Matrix Translator
    
From: ${sourceLanguage} to ${targetLanguage}
Date: ${new Date().toLocaleDateString()}

Original Text:
${sourceText}

Translation:
${translatedText}`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, 'translation.txt');
  }, []);

  return {
    exportAsPDF,
    exportAsDOCX,
    exportAsTXT,
  };
}