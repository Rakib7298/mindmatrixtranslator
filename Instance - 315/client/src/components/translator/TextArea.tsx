import * as React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface TextAreaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  readOnly?: boolean;
  isLoading?: boolean;
}

export function TextArea({ 
  value, 
  onChange, 
  placeholder, 
  className, 
  readOnly = false,
  isLoading = false 
}: TextAreaProps) {
  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'neu-input w-full rounded-2xl px-4 py-4 text-base resize-none transition-all duration-300 placeholder:text-muted-foreground/60 focus:placeholder:text-muted-foreground/40',
          readOnly && "cursor-default text-muted-foreground",
          className
        )}
        readOnly={readOnly}
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center neu-card rounded-2xl bg-background/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Translating...</span>
          </div>
        </div>
      )}
      <div className="absolute bottom-3 right-3 text-xs text-muted-foreground/60 bg-background/80 px-2 py-1 rounded-lg">
        {value.length} characters
      </div>
    </div>
  );
}