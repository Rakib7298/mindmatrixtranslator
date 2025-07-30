import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Settings, X } from 'lucide-react';
import { ApiKeySettings } from './ApiKeySettings';
import { motion, AnimatePresence } from 'framer-motion';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
          onClick={onClose} 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[80vh] overflow-y-auto"
        >
          <div className="neu-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Settings className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold gradient-text">Settings</h2>
              </div>
              <NeuButton onClick={onClose} size="icon" variant="ghost">
                <X className="h-4 w-4" />
              </NeuButton>
            </div>

            <div className="space-y-6">
              <ApiKeySettings />
              
              {/* Future settings sections can be added here */}
              <div className="neu-inset rounded-2xl p-4">
                <h3 className="text-lg font-semibold mb-3">More Settings Coming Soon</h3>
                <p className="text-sm text-muted-foreground">
                  Additional customization options will be available in future updates.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}