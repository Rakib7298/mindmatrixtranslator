import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { Users, Plus, Share, Edit, Check, X, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Collaborator {
  id: string;
  name: string;
  avatar: string;
  role: 'owner' | 'editor' | 'viewer';
  isOnline: boolean;
}

interface EditSuggestion {
  id: string;
  text: string;
  originalText: string;
  suggestedBy: string;
  timestamp: Date;
  votes: number;
  status: 'pending' | 'approved' | 'rejected';
}

export function CollaborativeTranslator() {
  const [document, setDocument] = React.useState('');
  const [translation, setTranslation] = React.useState('');
  const [collaborators, setCollaborators] = React.useState<Collaborator[]>([
    {
      id: '1',
      name: 'You',
      avatar: '👤',
      role: 'owner',
      isOnline: true,
    },
    {
      id: '2',
      name: 'Alice',
      avatar: '👩',
      role: 'editor',
      isOnline: true,
    },
    {
      id: '3',
      name: 'Bob',
      avatar: '👨',
      role: 'viewer',
      isOnline: false,
    },
  ]);
  const [suggestions, setSuggestions] = React.useState<EditSuggestion[]>([]);
  const [showInviteModal, setShowInviteModal] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState('');

  const addSuggestion = (originalText: string, suggestedText: string) => {
    const newSuggestion: EditSuggestion = {
      id: Date.now().toString(),
      text: suggestedText,
      originalText,
      suggestedBy: 'Alice',
      timestamp: new Date(),
      votes: 0,
      status: 'pending',
    };
    setSuggestions(prev => [...prev, newSuggestion]);
  };

  const approveSuggestion = (suggestionId: string) => {
    setSuggestions(prev =>
      prev.map(s =>
        s.id === suggestionId ? { ...s, status: 'approved' as const } : s
      )
    );
    
    const suggestion = suggestions.find(s => s.id === suggestionId);
    if (suggestion) {
      setTranslation(prev => prev.replace(suggestion.originalText, suggestion.text));
    }
  };

  const rejectSuggestion = (suggestionId: string) => {
    setSuggestions(prev =>
      prev.map(s =>
        s.id === suggestionId ? { ...s, status: 'rejected' as const } : s
      )
    );
  };

  const inviteCollaborator = () => {
    if (!inviteEmail) return;
    
    // Simulate adding a collaborator
    const newCollaborator: Collaborator = {
      id: Date.now().toString(),
      name: inviteEmail.split('@')[0],
      avatar: '👤',
      role: 'editor',
      isOnline: false,
    };
    
    setCollaborators(prev => [...prev, newCollaborator]);
    setInviteEmail('');
    setShowInviteModal(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-4">Collaborative Translator</h1>
        <p className="text-muted-foreground">Work together on translations in real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-3 space-y-6">
          {/* Document Editor */}
          <div className="neu-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Document Editor</h2>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {collaborators.slice(0, 3).map((collaborator) => (
                    <div
                      key={collaborator.id}
                      className="relative neu-card w-8 h-8 rounded-full flex items-center justify-center text-xs border-2 border-background"
                    >
                      <span>{collaborator.avatar}</span>
                      {collaborator.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>
                  ))}
                </div>
                <NeuButton
                  onClick={() => setShowInviteModal(true)}
                  size="sm"
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Invite
                </NeuButton>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Original Text
                </label>
                <textarea
                  value={document}
                  onChange={(e) => setDocument(e.target.value)}
                  className="neu-input w-full h-64 rounded-2xl p-4 resize-none"
                  placeholder="Start typing or paste your document here..."
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Translation
                </label>
                <textarea
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                  className="neu-input w-full h-64 rounded-2xl p-4 resize-none"
                  placeholder="Translation will appear here..."
                />
              </div>
            </div>
          </div>

          {/* Suggestions Panel */}
          <div className="neu-card rounded-3xl p-6">
            <h3 className="text-lg font-semibold mb-4">Translation Suggestions</h3>
            
            {suggestions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Edit className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No suggestions yet. Collaborators can suggest improvements.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {suggestions.map((suggestion) => (
                    <motion.div
                      key={suggestion.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className={`neu-inset rounded-2xl p-4 ${
                        suggestion.status === 'approved' ? 'border-green-500/30' :
                        suggestion.status === 'rejected' ? 'border-red-500/30' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-primary/20 px-2 py-1 rounded-full">
                            {suggestion.suggestedBy}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {suggestion.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        
                        {suggestion.status === 'pending' && (
                          <div className="flex gap-2">
                            <NeuButton
                              onClick={() => approveSuggestion(suggestion.id)}
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-green-500"
                            >
                              <Check className="h-4 w-4" />
                            </NeuButton>
                            <NeuButton
                              onClick={() => rejectSuggestion(suggestion.id)}
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-red-500"
                            >
                              <X className="h-4 w-4" />
                            </NeuButton>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <span className="text-xs text-muted-foreground">Original:</span>
                          <p className="text-sm bg-red-500/10 p-2 rounded">{suggestion.originalText}</p>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground">Suggested:</span>
                          <p className="text-sm bg-green-500/10 p-2 rounded">{suggestion.text}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Collaborators */}
          <div className="neu-card rounded-3xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Users className="h-5 w-5" />
              Collaborators
            </h3>
            
            <div className="space-y-3">
              {collaborators.map((collaborator) => (
                <div key={collaborator.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-8 h-8 neu-inset rounded-full flex items-center justify-center text-sm">
                        {collaborator.avatar}
                      </div>
                      {collaborator.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{collaborator.name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        {collaborator.role === 'owner' && <Crown className="h-3 w-3" />}
                        {collaborator.role}
                      </p>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    collaborator.isOnline ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="neu-card rounded-3xl p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <NeuButton className="w-full gap-2" variant="primary">
                <Share className="h-4 w-4" />
                Share Document
              </NeuButton>
              
              <NeuButton 
                className="w-full gap-2"
                onClick={() => addSuggestion("Hello world", "Hola mundo")}
              >
                <Edit className="h-4 w-4" />
                Add Test Suggestion
              </NeuButton>
              
              <NeuButton className="w-full gap-2" variant="ghost">
                Version History
              </NeuButton>
            </div>
          </div>

          {/* Document Stats */}
          <div className="neu-card rounded-3xl p-6">
            <h3 className="text-lg font-semibold mb-4">Document Stats</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Words:</span>
                <span>{document.split(' ').filter(w => w.length > 0).length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Characters:</span>
                <span>{document.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Suggestions:</span>
                <span>{suggestions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Collaborators:</span>
                <span>{collaborators.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowInviteModal(false)} />
          <div className="relative neu-card rounded-3xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Invite Collaborator</h3>
            
            <div className="space-y-4">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Enter email address"
                className="neu-input w-full px-4 py-3 rounded-xl"
              />
              
              <div className="flex gap-3">
                <NeuButton
                  onClick={inviteCollaborator}
                  variant="primary"
                  className="flex-1"
                  disabled={!inviteEmail}
                >
                  Send Invite
                </NeuButton>
                <NeuButton
                  onClick={() => setShowInviteModal(false)}
                  variant="ghost"
                  className="flex-1"
                >
                  Cancel
                </NeuButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}