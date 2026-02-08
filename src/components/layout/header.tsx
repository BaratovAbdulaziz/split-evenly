'use client';

import { Calculator, Plus, Settings, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { errorHandler } from '@/lib/error-handler';

interface HeaderProps {
  onCreateSpace?: (data?: any) => void;
  showCreateButton?: boolean;
  userName?: string;
  onLogout?: () => void;
  onNavigate?: (page: 'profile' | 'settings') => void;
}

export function Header({ onCreateSpace, showCreateButton = false, userName, onLogout, onNavigate }: HeaderProps) {
  const handleUserAction = (action: string) => {
    errorHandler.logUserAction(action, 'Header');
    if (action === 'logout_click') {
      onLogout?.();
    } else if (action === 'profile_click') {
      onNavigate?.('profile');
    } else if (action === 'settings_click') {
      onNavigate?.('settings');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo and Title */}
        <div className="flex items-center space-x-2">
          <Calculator className="h-6 w-6" />
          <h1 className="text-xl font-bold">SplitWise</h1>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          {showCreateButton && (
            <Button 
              onClick={() => {
                handleUserAction('create_space_click');
                onCreateSpace?.();
              }}
              className="hidden sm:flex"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Space
            </Button>
          )}
          
          <ThemeToggle />
          
          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="/placeholder-avatar.png" alt="User" />
                  <AvatarFallback>{userName?.substring(0, 2).toUpperCase() || 'U'}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuItem onClick={() => handleUserAction('profile_click')}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUserAction('settings_click')}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => handleUserAction('logout_click')}
                className="text-error"
              >
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}