import React, { useState } from 'react';
import { 
  ChevronRight, 
  Home, 
  Folder, 
  FileText,
  Function,
  Variable,
  Package,
  Class,
  Method,
  Property
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

interface Symbol {
  name: string;
  type: 'function' | 'class' | 'method' | 'property' | 'variable' | 'interface';
  line: number;
}

interface PathSegment {
  name: string;
  type: 'root' | 'folder' | 'file';
  path: string;
  children?: PathSegment[];
}

interface BreadcrumbProps {
  currentPath: string;
  currentFile?: string;
  currentSymbol?: Symbol;
  onNavigate: (path: string) => void;
  onSymbolNavigate: (symbol: Symbol) => void;
  symbols?: Symbol[];
  projectStructure?: PathSegment[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  currentPath,
  currentFile,
  currentSymbol,
  onNavigate,
  onSymbolNavigate,
  symbols = [],
  projectStructure = []
}) => {
  const [hoveredSegment, setHoveredSegment] = useState<number | null>(null);

  const pathSegments = currentPath.split('/').filter(Boolean);
  const segments: PathSegment[] = pathSegments.map((segment, index) => ({
    name: segment,
    type: index === pathSegments.length - 1 ? 'file' : 'folder',
    path: pathSegments.slice(0, index + 1).join('/')
  }));

  const getIcon = (type: PathSegment['type'] | Symbol['type']) => {
    switch (type) {
      case 'root': return <Home className="h-3 w-3" />;
      case 'folder': return <Folder className="h-3 w-3" />;
      case 'file': return <FileText className="h-3 w-3" />;
      case 'function': return <Function className="h-3 w-3" />;
      case 'class': return <Class className="h-3 w-3" />;
      case 'method': return <Method className="h-3 w-3" />;
      case 'property': return <Property className="h-3 w-3" />;
      case 'variable': return <Variable className="h-3 w-3" />;
      case 'interface': return <Package className="h-3 w-3" />;
      default: return <FileText className="h-3 w-3" />;
    }
  };

  const getTypeColor = (type: Symbol['type']) => {
    switch (type) {
      case 'function': return 'text-blue-600';
      case 'class': return 'text-purple-600';
      case 'method': return 'text-green-600';
      case 'property': return 'text-orange-600';
      case 'variable': return 'text-red-600';
      case 'interface': return 'text-indigo-600';
      default: return 'text-gray-600';
    }
  };

  const getSiblings = (segmentPath: string): PathSegment[] => {
    const segments = segmentPath.split('/').filter(Boolean);
    let current = projectStructure;
    
    // Navigate to parent directory
    for (let i = 0; i < segments.length - 1; i++) {
      const found = current.find(item => item.name === segments[i]);
      if (found && found.children) {
        current = found.children;
      }
    }
    
    return current;
  };

  const filteredSymbols = symbols.filter(symbol => 
    symbol.name.toLowerCase().includes('')
  );

  return (
    <div className="h-8 bg-background border-b border-border flex items-center px-3 text-sm overflow-hidden">
      {/* Root */}
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-2 text-xs hover:bg-accent/50"
        onClick={() => onNavigate('/')}
      >
        <Home className="h-3 w-3 mr-1" />
        <span className="hidden sm:inline">Project</span>
      </Button>

      {/* Path segments */}
      {segments.map((segment, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="h-3 w-3 text-muted-foreground mx-1" />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={`h-6 px-2 text-xs hover:bg-accent/50 ${
                  index === segments.length - 1 ? 'font-medium' : ''
                }`}
                onMouseEnter={() => setHoveredSegment(index)}
                onMouseLeave={() => setHoveredSegment(null)}
              >
                {getIcon(segment.type)}
                <span className="ml-1 max-w-32 truncate">{segment.name}</span>
                {hoveredSegment === index && (
                  <ChevronRight className="h-3 w-3 ml-1 rotate-90" />
                )}
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="start" className="w-48">
              {getSiblings(segment.path).map((sibling, siblingIndex) => (
                <DropdownMenuItem
                  key={siblingIndex}
                  onClick={() => onNavigate(sibling.path)}
                  className="text-sm"
                >
                  {getIcon(sibling.type)}
                  <span className="ml-2">{sibling.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </React.Fragment>
      ))}

      {/* Current symbol */}
      {currentSymbol && (
        <>
          <ChevronRight className="h-3 w-3 text-muted-foreground mx-1" />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs hover:bg-accent/50 font-medium"
              >
                {getIcon(currentSymbol.type)}
                <span className={`ml-1 ${getTypeColor(currentSymbol.type)}`}>
                  {currentSymbol.name}
                </span>
                <ChevronRight className="h-3 w-3 ml-1 rotate-90" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="start" className="w-56 max-h-64 overflow-y-auto">
              <div className="px-2 py-1 text-xs font-semibold text-muted-foreground border-b">
                Symbols in {currentFile}
              </div>
              {filteredSymbols.map((symbol, index) => (
                <DropdownMenuItem
                  key={index}
                  onClick={() => onSymbolNavigate(symbol)}
                  className="text-sm flex items-center justify-between"
                >
                  <div className="flex items-center">
                    {getIcon(symbol.type)}
                    <span className={`ml-2 ${getTypeColor(symbol.type)}`}>
                      {symbol.name}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {symbol.line}
                  </span>
                </DropdownMenuItem>
              ))}
              {filteredSymbols.length === 0 && (
                <div className="px-2 py-4 text-xs text-muted-foreground text-center">
                  No symbols found
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}

      {/* File info */}
      <div className="ml-auto flex items-center space-x-2 text-xs text-muted-foreground">
        {currentFile && (
          <>
            <span>•</span>
            <span>{currentFile}</span>
          </>
        )}
        {symbols.length > 0 && (
          <>
            <span>•</span>
            <span>{symbols.length} symbols</span>
          </>
        )}
      </div>
    </div>
  );
};