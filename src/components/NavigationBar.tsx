import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Home,
  BookOpen,
  TrendingUp,
  MessageCircle,
  Settings,
  User,
  LogOut,
  Accessibility
} from 'lucide-react';

interface NavigationBarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout?: () => void;
  highContrast: boolean;
  onToggleContrast: () => void;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({
  currentView,
  onViewChange,
  onLogout,
  highContrast,
  onToggleContrast,
}) => {
  const navItems = [
    { id: 'welcome', icon: Home, label: 'Home' },
    { id: 'learning', icon: BookOpen, label: 'Learn' },
    { id: 'progress', icon: TrendingUp, label: 'Progress' },
    { id: 'chat', icon: MessageCircle, label: 'Chat' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className={`bg-card border-b border-border shadow-lg ${highContrast ? 'high-contrast' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-lavender to-mint p-2 rounded-xl">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="ml-3 text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">LearnAble</span>
          </div>

          {/* Navigation Items */}
          <div className="flex items-center space-x-2">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? "default" : "ghost"}
                size="sm"
                className={`flex items-center gap-2 transition-all duration-300 ${currentView === item.id
                  ? 'bg-gradient-primary scale-105'
                  : 'hover:scale-102'
                  }`}
                onClick={() => onViewChange(item.id)}
                aria-label={item.label}
              >
                <item.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Button>
            ))}
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleContrast}
              aria-label="Toggle high contrast"
              className="hover:scale-105 transition-all duration-300"
            >
              <Accessibility className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="hover:scale-105 transition-all duration-300"
              aria-label="User profile"
            >
              <User className="h-4 w-4" />
            </Button>

            {onLogout && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                className="hover:scale-105 transition-all duration-300 text-destructive hover:text-destructive"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};