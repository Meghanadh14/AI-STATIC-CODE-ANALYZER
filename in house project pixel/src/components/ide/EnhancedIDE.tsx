import React, { useState, useEffect, useCallback } from 'react';
import { CommandPalette } from './CommandPalette';
import { StatusBar } from './StatusBar';
import { AdvancedSidebar } from './AdvancedSidebar';
import { Breadcrumb } from './Breadcrumb';
import { NotificationCenter, useNotifications } from './NotificationCenter';
import { IDELayout } from './IDELayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowLeft, Command } from 'lucide-react';

interface EnhancedIDEProps {
  // You can add props here for customization
}

export const EnhancedIDE: React.FC<EnhancedIDEProps> = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentPath, setCurrentPath] = useState('src/App.tsx');
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  
  const {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    dismiss,
    clearAll,
    updateProgress
  } = useNotifications();

  // Mock data for demonstration
  const mockCurrentFile = {
    name: 'App.tsx',
    language: 'typescript',
    size: 2048,
    encoding: 'utf-8',
    lineEndings: 'LF'
  };

  const mockGitStatus = {
    branch: 'main',
    ahead: 2,
    behind: 0,
    changes: 3,
    staged: 1
  };

  const mockProblems = {
    errors: 0,
    warnings: 2,
    info: 1
  };

  const mockSymbols = [
    { name: 'App', type: 'function' as const, line: 5 },
    { name: 'handleClick', type: 'function' as const, line: 15 },
    { name: 'UserInterface', type: 'interface' as const, line: 25 },
    { name: 'userData', type: 'variable' as const, line: 35 }
  ];

  const mockProjectStructure = [
    {
      name: 'src',
      type: 'folder' as const,
      path: 'src',
      children: [
        { name: 'App.tsx', type: 'file' as const, path: 'src/App.tsx' },
        { name: 'main.py', type: 'file' as const, path: 'src/main.py' }
      ]
    },
    { name: 'README.md', type: 'file' as const, path: 'README.md' }
  ];

  // Keyboard shortcut handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Demo notification on mount
  useEffect(() => {
    addNotification({
      type: 'info',
      title: 'Welcome to Enhanced IDE',
      message: 'All advanced features are now active! Try Ctrl+Shift+P for command palette.'
    });
  }, [addNotification]);

  // Command palette actions
  const handleNewFile = useCallback(() => {
    addNotification({
      type: 'success',
      title: 'File Created',
      message: 'New file has been created successfully.'
    });
  }, [addNotification]);

  const handleOpenFile = useCallback(() => {
    // Simulate file opening
    addNotification({
      type: 'info',
      title: 'Opening File',
      message: 'Select a file to open...'
    });
  }, [addNotification]);

  const handleSaveFile = useCallback(() => {
    setLastSaved(new Date());
    addNotification({
      type: 'success',
      title: 'File Saved',
      message: `${mockCurrentFile.name} saved successfully.`
    });
  }, [addNotification, mockCurrentFile.name]);

  const handleRunCode = useCallback(() => {
    const id = addNotification({
      type: 'info',
      title: 'Running Code',
      message: 'Executing your code...',
      progress: 0,
      persistent: true
    });

    // Simulate progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      updateProgress(id, progress);
      
      if (progress >= 100) {
        clearInterval(interval);
        dismiss(id);
        addNotification({
          type: 'success',
          title: 'Execution Complete',
          message: 'Code executed successfully!'
        });
      }
    }, 500);
  }, [addNotification, updateProgress, dismiss]);

  const handleToggleTheme = useCallback(() => {
    addNotification({
      type: 'info',
      title: 'Theme Changed',
      message: 'Theme toggle functionality would be implemented here.'
    });
  }, [addNotification]);

  const handleToggleTerminal = useCallback(() => {
    addNotification({
      type: 'info',
      title: 'Terminal Toggle',
      message: 'Terminal panel toggled.'
    });
  }, [addNotification]);

  const handleOpenSettings = useCallback(() => {
    addNotification({
      type: 'info',
      title: 'Settings',
      message: 'Opening settings panel...'
    });
  }, [addNotification]);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  const handleSearch = useCallback(() => {
    addNotification({
      type: 'info',
      title: 'Search',
      message: 'Global search functionality activated.'
    });
  }, [addNotification]);

  const handleNavigate = useCallback((path: string) => {
    setCurrentPath(path);
    addNotification({
      type: 'info',
      title: 'Navigation',
      message: `Navigated to ${path}`
    });
  }, [addNotification]);

  const handleSymbolNavigate = useCallback((symbol: { name: string; line: number }) => {
    setCursorPosition({ line: symbol.line, column: 1 });
    addNotification({
      type: 'info',
      title: 'Symbol Navigation',
      message: `Jumped to ${symbol.name} at line ${symbol.line}`
    });
  }, [addNotification]);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Toolbar */}
      <div className="h-12 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggleSidebar}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </Button>
          <h1 className="text-lg font-semibold text-sidebar-foreground">
            Enhanced Pixel Workbench
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-1"
          >
            <Command className="h-4 w-4" />
            <span className="hidden sm:inline">Command Palette</span>
            <kbd className="hidden sm:inline pointer-events-none select-none items-center gap-1 rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
              ⌘⇧P
            </kbd>
          </Button>
          <NotificationCenter
            notifications={notifications}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
            onDismiss={dismiss}
            onClearAll={clearAll}
          />
        </div>
      </div>

      {/* Breadcrumb */}
      <Breadcrumb
        currentPath={currentPath}
        currentFile={mockCurrentFile.name}
        symbols={mockSymbols}
        projectStructure={mockProjectStructure}
        onNavigate={handleNavigate}
        onSymbolNavigate={handleSymbolNavigate}
      />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        <AdvancedSidebar
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
        />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <IDELayout />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar
        currentFile={mockCurrentFile}
        cursorPosition={cursorPosition}
        gitStatus={mockGitStatus}
        problems={mockProblems}
        lastSaved={lastSaved}
        onLanguageClick={() => addNotification({
          type: 'info',
          title: 'Language Settings',
          message: 'Language mode selection would open here.'
        })}
        onEncodingClick={() => addNotification({
          type: 'info',
          title: 'Encoding Settings',
          message: 'Encoding selection would open here.'
        })}
        onIndentClick={() => addNotification({
          type: 'info',
          title: 'Indentation Settings',
          message: 'Indentation settings would open here.'
        })}
        onGitClick={() => addNotification({
          type: 'info',
          title: 'Git Integration',
          message: 'Git panel would open here.'
        })}
        onProblemsClick={() => addNotification({
          type: 'info',
          title: 'Problems Panel',
          message: 'Problems panel would open here.'
        })}
      />

      {/* Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onNewFile={handleNewFile}
        onOpenFile={handleOpenFile}
        onSaveFile={handleSaveFile}
        onRunCode={handleRunCode}
        onToggleTheme={handleToggleTheme}
        onToggleTerminal={handleToggleTerminal}
        onOpenSettings={handleOpenSettings}
        onToggleSidebar={handleToggleSidebar}
        onSearch={handleSearch}
      />
    </div>
  );
};