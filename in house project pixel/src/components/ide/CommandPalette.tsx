import React, { useState, useEffect, useRef } from 'react';
import { Command, FileText, Search, Settings, Play, Save, FolderOpen, Palette, Terminal, Grid, GitBranch, Bug } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface CommandItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  keywords: string[];
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewFile: () => void;
  onOpenFile: () => void;
  onSaveFile: () => void;
  onRunCode: () => void;
  onToggleTheme: () => void;
  onToggleTerminal: () => void;
  onOpenSettings: () => void;
  onToggleSidebar: () => void;
  onSearch: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  onNewFile,
  onOpenFile,
  onSaveFile,
  onRunCode,
  onToggleTheme,
  onToggleTerminal,
  onOpenSettings,
  onToggleSidebar,
  onSearch
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentCommands, setRecentCommands] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: CommandItem[] = [
    {
      id: 'new-file',
      title: 'New File',
      description: 'Create a new file',
      category: 'File',
      keywords: ['new', 'create', 'file'],
      icon: FileText,
      shortcut: 'Ctrl+N',
      action: onNewFile
    },
    {
      id: 'open-file',
      title: 'Open File',
      description: 'Open an existing file',
      category: 'File',
      keywords: ['open', 'file', 'load'],
      icon: FolderOpen,
      shortcut: 'Ctrl+O',
      action: onOpenFile
    },
    {
      id: 'save-file',
      title: 'Save File',
      description: 'Save current file',
      category: 'File',
      keywords: ['save', 'file'],
      icon: Save,
      shortcut: 'Ctrl+S',
      action: onSaveFile
    },
    {
      id: 'run-code',
      title: 'Run Code',
      description: 'Execute the current file',
      category: 'Run',
      keywords: ['run', 'execute', 'play', 'start'],
      icon: Play,
      shortcut: 'Ctrl+F5',
      action: onRunCode
    },
    {
      id: 'toggle-theme',
      title: 'Toggle Theme',
      description: 'Switch between light and dark themes',
      category: 'View',
      keywords: ['theme', 'dark', 'light', 'appearance'],
      icon: Palette,
      shortcut: 'Ctrl+K Ctrl+T',
      action: onToggleTheme
    },
    {
      id: 'toggle-terminal',
      title: 'Toggle Terminal',
      description: 'Show/hide terminal panel',
      category: 'View',
      keywords: ['terminal', 'console', 'output'],
      icon: Terminal,
      shortcut: 'Ctrl+`',
      action: onToggleTerminal
    },
    {
      id: 'toggle-sidebar',
      title: 'Toggle Sidebar',
      description: 'Show/hide sidebar',
      category: 'View',
      keywords: ['sidebar', 'panel', 'explorer'],
      icon: Grid,
      shortcut: 'Ctrl+B',
      action: onToggleSidebar
    },
    {
      id: 'search-files',
      title: 'Search in Files',
      description: 'Search across all files',
      category: 'Search',
      keywords: ['search', 'find', 'grep'],
      icon: Search,
      shortcut: 'Ctrl+Shift+F',
      action: onSearch
    },
    {
      id: 'settings',
      title: 'Open Settings',
      description: 'Configure editor settings',
      category: 'Settings',
      keywords: ['settings', 'preferences', 'config'],
      icon: Settings,
      shortcut: 'Ctrl+,',
      action: onOpenSettings
    },
    {
      id: 'git-status',
      title: 'Git Status',
      description: 'View git repository status',
      category: 'Git',
      keywords: ['git', 'status', 'version', 'control'],
      icon: GitBranch,
      action: () => console.log('Git status not implemented')
    },
    {
      id: 'debug-start',
      title: 'Start Debugging',
      description: 'Start debugging session',
      category: 'Debug',
      keywords: ['debug', 'breakpoint', 'step'],
      icon: Bug,
      shortcut: 'F5',
      action: () => console.log('Debug not implemented')
    }
  ];

  // Fuzzy search implementation
  const fuzzyMatch = (text: string, query: string): number => {
    const textLower = text.toLowerCase();
    const queryLower = query.toLowerCase();
    
    if (textLower.includes(queryLower)) {
      return queryLower.length / textLower.length;
    }
    
    let score = 0;
    let queryIndex = 0;
    
    for (let i = 0; i < textLower.length && queryIndex < queryLower.length; i++) {
      if (textLower[i] === queryLower[queryIndex]) {
        score += 1;
        queryIndex++;
      }
    }
    
    return queryIndex === queryLower.length ? score / textLower.length : 0;
  };

  const filteredCommands = query
    ? commands
        .map(cmd => ({
          ...cmd,
          score: Math.max(
            fuzzyMatch(cmd.title, query),
            fuzzyMatch(cmd.description || '', query),
            ...cmd.keywords.map(keyword => fuzzyMatch(keyword, query))
          )
        }))
        .filter(cmd => cmd.score > 0)
        .sort((a, b) => b.score - a.score)
    : commands.filter(cmd => recentCommands.includes(cmd.id)).concat(
        commands.filter(cmd => !recentCommands.includes(cmd.id))
      );

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev === 0 ? filteredCommands.length - 1 : prev - 1);
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          executeCommand(filteredCommands[selectedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        onOpenChange(false);
        break;
    }
  };

  const executeCommand = (command: CommandItem) => {
    command.action();
    setRecentCommands(prev => [command.id, ...prev.filter(id => id !== command.id)].slice(0, 5));
    onOpenChange(false);
    setQuery('');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'File': return FileText;
      case 'View': return Grid;
      case 'Search': return Search;
      case 'Settings': return Settings;
      case 'Run': return Play;
      case 'Git': return GitBranch;
      case 'Debug': return Bug;
      default: return Command;
    }
  };

  const groupedCommands = filteredCommands.reduce((groups, command) => {
    const category = command.category;
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(command);
    return groups;
  }, {} as Record<string, typeof filteredCommands>);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <div className="border-b">
          <div className="flex items-center px-4 py-3">
            <Command className="h-4 w-4 mr-2 text-muted-foreground" />
            <Input
              ref={inputRef}
              placeholder="Type a command or search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="border-0 focus-visible:ring-0 text-base"
            />
          </div>
        </div>
        
        <div className="max-h-96 overflow-auto">
          {Object.entries(groupedCommands).map(([category, commands]) => (
            <div key={category} className="py-2">
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {category}
              </div>
              {commands.map((command, index) => {
                const globalIndex = filteredCommands.findIndex(cmd => cmd.id === command.id);
                const IconComponent = command.icon;
                const isSelected = globalIndex === selectedIndex;
                const isRecent = recentCommands.includes(command.id);
                
                return (
                  <div
                    key={command.id}
                    className={`px-4 py-2 cursor-pointer flex items-center justify-between hover:bg-muted/50 ${
                      isSelected ? 'bg-accent' : ''
                    }`}
                    onClick={() => executeCommand(command)}
                  >
                    <div className="flex items-center space-x-3">
                      <IconComponent className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{command.title}</span>
                          {isRecent && <Badge variant="outline" className="text-xs">Recent</Badge>}
                        </div>
                        {command.description && (
                          <p className="text-sm text-muted-foreground">{command.description}</p>
                        )}
                      </div>
                    </div>
                    
                    {command.shortcut && (
                      <Badge variant="secondary" className="text-xs font-mono">
                        {command.shortcut}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          
          {filteredCommands.length === 0 && query && (
            <div className="px-4 py-8 text-center text-muted-foreground">
              <Command className="h-8 w-8 mx-auto mb-2" />
              <p>No commands found for "{query}"</p>
            </div>
          )}
        </div>
        
        <div className="border-t px-4 py-2 text-xs text-muted-foreground flex justify-between">
          <span>Use ↑↓ to navigate, ↵ to execute, ESC to close</span>
          <span>{filteredCommands.length} commands</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};