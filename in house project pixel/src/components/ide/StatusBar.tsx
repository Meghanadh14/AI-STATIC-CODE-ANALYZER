import React, { useState, useEffect } from 'react';
import { 
  GitBranch, 
  AlertTriangle, 
  CheckCircle, 
  Circle, 
  Zap,
  Wifi,
  WifiOff,
  Clock,
  FileText,
  MousePointer,
  Hash,
  Settings
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface StatusBarProps {
  currentFile?: {
    name: string;
    language: string;
    size?: number;
    encoding?: string;
    lineEndings?: string;
  };
  cursorPosition?: {
    line: number;
    column: number;
    selection?: number;
  };
  gitStatus?: {
    branch: string;
    ahead?: number;
    behind?: number;
    changes?: number;
    staged?: number;
  };
  problems?: {
    errors: number;
    warnings: number;
    info: number;
  };
  isConnected?: boolean;
  lastSaved?: Date;
  indentType?: 'spaces' | 'tabs';
  indentSize?: number;
  onLanguageClick?: () => void;
  onEncodingClick?: () => void;
  onIndentClick?: () => void;
  onGitClick?: () => void;
  onProblemsClick?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  currentFile,
  cursorPosition,
  gitStatus,
  problems,
  isConnected = true,
  lastSaved,
  indentType = 'spaces',
  indentSize = 2,
  onLanguageClick,
  onEncodingClick,
  onIndentClick,
  onGitClick,
  onProblemsClick
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatLastSaved = (date?: Date): string => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 min ago';
    if (minutes < 60) return `${minutes} mins ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    
    return date.toLocaleDateString();
  };

  const getLanguageColor = (language: string): string => {
    const colors: Record<string, string> = {
      javascript: 'bg-yellow-500',
      typescript: 'bg-blue-500',
      python: 'bg-green-500',
      java: 'bg-orange-500',
      cpp: 'bg-purple-500',
      c: 'bg-gray-500',
      html: 'bg-red-500',
      css: 'bg-blue-400',
      json: 'bg-gray-400',
      markdown: 'bg-indigo-500',
      xml: 'bg-orange-400',
      yaml: 'bg-red-400'
    };
    return colors[language] || 'bg-gray-400';
  };

  const totalProblems = problems ? problems.errors + problems.warnings + problems.info : 0;

  return (
    <div className="h-6 bg-accent/20 border-t border-border flex items-center justify-between px-2 text-xs">
      {/* Left side - File info and git */}
      <div className="flex items-center space-x-4">
        {/* Git status */}
        {gitStatus && (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 text-xs hover:bg-accent/50"
            onClick={onGitClick}
          >
            <GitBranch className="h-3 w-3 mr-1" />
            <span>{gitStatus.branch}</span>
            {gitStatus.ahead && <span className="ml-1 text-blue-400">↑{gitStatus.ahead}</span>}
            {gitStatus.behind && <span className="ml-1 text-orange-400">↓{gitStatus.behind}</span>}
            {gitStatus.changes && <Circle className="h-2 w-2 ml-1 fill-yellow-400 text-yellow-400" />}
          </Button>
        )}

        {/* File info */}
        {currentFile && (
          <div className="flex items-center space-x-2">
            <FileText className="h-3 w-3 text-muted-foreground" />
            <span className="font-medium">{currentFile.name}</span>
            {currentFile.size && (
              <span className="text-muted-foreground">({formatFileSize(currentFile.size)})</span>
            )}
          </div>
        )}

        {/* Problems */}
        {problems && totalProblems > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 text-xs hover:bg-accent/50"
            onClick={onProblemsClick}
          >
            {problems.errors > 0 && (
              <div className="flex items-center mr-2">
                <AlertTriangle className="h-3 w-3 text-red-500 mr-1" />
                <span className="text-red-500">{problems.errors}</span>
              </div>
            )}
            {problems.warnings > 0 && (
              <div className="flex items-center mr-2">
                <AlertTriangle className="h-3 w-3 text-yellow-500 mr-1" />
                <span className="text-yellow-500">{problems.warnings}</span>
              </div>
            )}
            {problems.info > 0 && (
              <div className="flex items-center">
                <Circle className="h-3 w-3 text-blue-500 mr-1" />
                <span className="text-blue-500">{problems.info}</span>
              </div>
            )}
          </Button>
        )}
      </div>

      {/* Right side - Language, encoding, cursor position, etc. */}
      <div className="flex items-center space-x-4">
        {/* Connection status */}
        <div className="flex items-center">
          {isConnected ? (
            <Wifi className="h-3 w-3 text-green-500" />
          ) : (
            <WifiOff className="h-3 w-3 text-red-500" />
          )}
        </div>

        {/* Last saved */}
        {lastSaved && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-5 px-2 text-xs hover:bg-accent/50">
                <Clock className="h-3 w-3 mr-1" />
                <span>{formatLastSaved(lastSaved)}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2">
              <div className="text-xs">
                <div className="font-medium mb-1">Last saved:</div>
                <div>{lastSaved.toLocaleString()}</div>
              </div>
            </PopoverContent>
          </Popover>
        )}

        {/* Cursor position */}
        {cursorPosition && (
          <div className="flex items-center space-x-1">
            <MousePointer className="h-3 w-3 text-muted-foreground" />
            <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
            {cursorPosition.selection && cursorPosition.selection > 0 && (
              <span className="text-muted-foreground">({cursorPosition.selection} selected)</span>
            )}
          </div>
        )}

        {/* Indentation */}
        <Button
          variant="ghost"
          size="sm"
          className="h-5 px-2 text-xs hover:bg-accent/50"
          onClick={onIndentClick}
        >
          <Hash className="h-3 w-3 mr-1" />
          <span>{indentType === 'spaces' ? 'Spaces' : 'Tabs'}: {indentSize}</span>
        </Button>

        {/* Encoding */}
        {currentFile?.encoding && (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 text-xs hover:bg-accent/50"
            onClick={onEncodingClick}
          >
            <span>{currentFile.encoding.toUpperCase()}</span>
          </Button>
        )}

        {/* Line endings */}
        {currentFile?.lineEndings && (
          <Badge variant="outline" className="h-5 text-xs">
            {currentFile.lineEndings}
          </Badge>
        )}

        {/* Language */}
        {currentFile?.language && (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 text-xs hover:bg-accent/50"
            onClick={onLanguageClick}
          >
            <div className={`w-2 h-2 rounded-full mr-1 ${getLanguageColor(currentFile.language)}`} />
            <span className="capitalize">{currentFile.language}</span>
          </Button>
        )}

        {/* Current time */}
        <div className="flex items-center text-muted-foreground">
          <Clock className="h-3 w-3 mr-1" />
          <span>{formatTime(currentTime)}</span>
        </div>
      </div>
    </div>
  );
};