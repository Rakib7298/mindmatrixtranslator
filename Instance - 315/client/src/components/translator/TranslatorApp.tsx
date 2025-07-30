import * as React from 'react';
import { TranslatorHeader } from './TranslatorHeader';
import { TranslatorMain } from './TranslatorMain';
import { TranslatorProvider } from './TranslatorContext';

export function TranslatorApp() {
  return (
    <TranslatorProvider>
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <TranslatorHeader />
        <TranslatorMain />
      </div>
    </TranslatorProvider>
  );
}