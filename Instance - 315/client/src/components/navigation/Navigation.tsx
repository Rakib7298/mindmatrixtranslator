import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NeuButton } from '@/components/ui/neu-button';
import { 
  Globe, 
  Mic, 
  Camera, 
  Eye, 
  MessageCircle, 
  Users, 
  BarChart3,
  Moon,
  Sun,
  Menu,
  X,
  Settings
} from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { SettingsPanel } from '../settings/SettingsPanel';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Globe, label: 'Text' },
  { path: '/voice', icon: Mic, label: 'Voice' },
  { path: '/image', icon: Camera, label: 'Image' },
  { path: '/ar', icon: Eye, label: 'AR' },
  { path: '/chat', icon: MessageCircle, label: 'Chat' },
  { path: '/collaborate', icon: Users, label: 'Collaborate' },
  { path: '/dashboard', icon: BarChart3, label: 'Analytics' },
];

export function Navigation() {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  return (
    <>
      <nav className="sticky top-0 z-40 neu-card border-b border-border/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="neu-card p-2 rounded-xl">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xl font-bold gradient-text hidden sm:block">
                Mind Matrix
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path}>
                    <NeuButton
                      variant={isActive ? 'primary' : 'ghost'}
                      size="sm"
                      className="gap-2"
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </NeuButton>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <NeuButton
                onClick={() => setIsSettingsOpen(true)}
                variant="ghost"
                size="icon"
              >
                <Settings className="h-4 w-4" />
              </NeuButton>

              <NeuButton
                onClick={toggleTheme}
                variant="ghost"
                size="icon"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </NeuButton>

              {/* Mobile Menu Button */}
              <NeuButton
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                variant="ghost"
                size="icon"
                className="lg:hidden"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </NeuButton>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-border/50">
              <div className="grid grid-cols-2 gap-2 mt-4">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link 
                      key={item.path} 
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <NeuButton
                        variant={isActive ? 'primary' : 'ghost'}
                        size="sm"
                        className="w-full gap-2"
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </NeuButton>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </nav>

      <SettingsPanel 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </>
  );
}