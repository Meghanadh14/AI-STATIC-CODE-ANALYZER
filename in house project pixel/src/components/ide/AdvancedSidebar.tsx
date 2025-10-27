import React, { useState } from 'react';
import {
  Search,
  GitBranch,
  Bug, // Keep Bug
  Files, // Keep Files
  Settings2, // Keep Settings2
  Plus, // Keep Plus
  RefreshCw, // Keep RefreshCw
  Filter, // Keep Filter
  ChevronRight, // Keep ChevronRight
  ChevronDown, // Keep ChevronDown
  Circle, // Keep Circle
  FileText, // Keep FileText
  Folder, // Keep Folder
  History, // Keep History
  Play, // Keep Play
  Pause, // Keep Pause
  Square, // Keep Square
  // Use standard icons for the debug functions and extensions
  ChevronsRight, // NEW: Standard for StepInto
  ChevronsUp, // NEW: Standard for StepOver
  ChevronsLeft, // NEW: Standard for StepOut
  Boxes as Extensions, // NEW: Standard for Extensions (aliased to match JSX)
  AlertTriangle // Necessary for the overall design
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface SearchResult {
  file: string;
  line: number;
  text: string;
  matches: { start: number; end: number }[];
}

interface GitChange {
  file: string;
  status: 'modified' | 'added' | 'deleted' | 'renamed';
  staged: boolean;
}

interface Extension {
  id: string;
  name: string;
  description: string;
  version: string;
  installed: boolean;
  enabled: boolean;
  author: string;
}

interface DebugSession {
  id: string;
  name: string;
  status: 'running' | 'paused' | 'stopped';
}

export const AdvancedSidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [gitChanges, setGitChanges] = useState<GitChange[]>([
    { file: 'src/App.tsx', status: 'modified', staged: false },
    { file: 'src/components/Sidebar.tsx', status: 'added', staged: true },
    { file: 'README.md', status: 'modified', staged: false }
  ]);
  const [extensions, setExtensions] = useState<Extension[]>([
    {
      id: 'prettier',
      name: 'Prettier',
      description: 'Code formatter',
      version: '1.0.0',
      installed: true,
      enabled: true,
      author: 'Prettier'
    },
    {
      id: 'eslint',
      name: 'ESLint',
      description: 'JavaScript linter',
      version: '2.4.0',
      installed: true,
      enabled: true,
      author: 'ESLint'
    },
    {
      id: 'gitlens',
      name: 'GitLens',
      description: 'Git supercharged',
      version: '12.0.0',
      installed: false,
      enabled: false,
      author: 'Eric Amodio'
    }
  ]);
  const [debugSessions, setDebugSessions] = useState<DebugSession[]>([
    { id: '1', name: 'Node.js Debug', status: 'stopped' }
  ]);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    
    // Simulate search results
    const mockResults: SearchResult[] = [
      {
        file: 'src/App.tsx',
        line: 15,
        text: `import { ${searchQuery} } from 'lucide-react';`,
        matches: [{ start: 9, end: 9 + searchQuery.length }]
      },
      {
        file: 'src/components/Button.tsx',
        line: 23,
        text: `const ${searchQuery}Component = () => {`,
        matches: [{ start: 6, end: 6 + searchQuery.length }]
      }
    ];
    setSearchResults(mockResults);
  };

  const getStatusIcon = (status: GitChange['status']) => {
    switch (status) {
      case 'modified': return <Circle className="h-3 w-3 text-yellow-500" />;
      case 'added': return <Plus className="h-3 w-3 text-green-500" />;
      case 'deleted': return <Square className="h-3 w-3 text-red-500" />;
      case 'renamed': return <RefreshCw className="h-3 w-3 text-blue-500" />;
    }
  };

  const getDebugIcon = (status: DebugSession['status']) => {
    switch (status) {
      case 'running': return <Play className="h-3 w-3 text-green-500" />;
      case 'paused': return <Pause className="h-3 w-3 text-yellow-500" />;
      case 'stopped': return <Square className="h-3 w-3 text-red-500" />;
    }
  };

  if (isCollapsed) {
    return (
      <div className="w-12 bg-sidebar border-r border-sidebar-border flex flex-col items-center py-4 space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="w-8 h-8 p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
          <Files className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
          <Search className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
          <GitBranch className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
          <Bug className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
          <Extensions className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-80 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-2 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-sidebar-foreground">Explorer</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="w-6 h-6 p-0"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="files" className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-5 h-10 rounded-none border-b">
          <TabsTrigger value="files" className="data-[state=active]:bg-accent">
            <Files className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="search" className="data-[state=active]:bg-accent">
            <Search className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="git" className="data-[state=active]:bg-accent">
            <GitBranch className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="debug" className="data-[state=active]:bg-accent">
            <Bug className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="extensions" className="data-[state=active]:bg-accent">
            <Extensions className="h-4 w-4" />
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-hidden">
          <TabsContent value="files" className="h-full m-0 p-0">
            <div className="p-3">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-muted-foreground uppercase">Files</span>
                <div className="flex space-x-1">
                  <Button variant="ghost" size="sm" className="w-6 h-6 p-0">
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="w-6 h-6 p-0">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex items-center space-x-2 hover:bg-accent/50 p-1 rounded cursor-pointer">
                  <ChevronDown className="h-3 w-3" />
                  <Folder className="h-4 w-4 text-blue-500" />
                  <span>src</span>
                </div>
                <div className="ml-5 space-y-1">
                  <div className="flex items-center space-x-2 hover:bg-accent/50 p-1 rounded cursor-pointer">
                    <FileText className="h-4 w-4 text-blue-400" />
                    <span>App.tsx</span>
                  </div>
                  <div className="flex items-center space-x-2 hover:bg-accent/50 p-1 rounded cursor-pointer">
                    <FileText className="h-4 w-4 text-green-400" />
                    <span>main.py</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 hover:bg-accent/50 p-1 rounded cursor-pointer">
                  <FileText className="h-4 w-4 text-orange-400" />
                  <span>README.md</span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="search" className="h-full m-0 p-0">
            <div className="p-3">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Search files..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <Button size="sm" onClick={handleSearch}>
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Filter className="h-3 w-3 mr-1" />
                    Filter
                  </Button>
                  <Badge variant="secondary">{searchResults.length} results</Badge>
                </div>

                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {searchResults.map((result, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center space-x-2 text-sm font-medium">
                          <FileText className="h-3 w-3" />
                          <span>{result.file}</span>
                          <Badge variant="outline" className="text-xs">
                            Line {result.line}
                          </Badge>
                        </div>
                        <div className="ml-5 text-xs text-muted-foreground font-mono bg-muted p-2 rounded">
                          {result.text}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="git" className="h-full m-0 p-0">
            <div className="p-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase">Changes</span>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="sm" className="w-6 h-6 p-0">
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="w-6 h-6 p-0">
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <ScrollArea className="h-80">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground mb-2">Staged Changes</div>
                    {gitChanges.filter(change => change.staged).map((change, index) => (
                      <div key={index} className="flex items-center space-x-2 hover:bg-accent/50 p-1 rounded cursor-pointer text-sm">
                        {getStatusIcon(change.status)}
                        <span>{change.file}</span>
                        <span className="text-xs text-muted-foreground uppercase">{change.status}</span>
                      </div>
                    ))}
                    
                    <div className="text-xs font-medium text-muted-foreground mb-2 mt-4">Changes</div>
                    {gitChanges.filter(change => !change.staged).map((change, index) => (
                      <div key={index} className="flex items-center space-x-2 hover:bg-accent/50 p-1 rounded cursor-pointer text-sm">
                        {getStatusIcon(change.status)}
                        <span>{change.file}</span>
                        <span className="text-xs text-muted-foreground uppercase">{change.status}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="debug" className="h-full m-0 p-0">
            <div className="p-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase">Debug</span>
                  <Button variant="ghost" size="sm" className="w-6 h-6 p-0">
                    <Settings2 className="h-3 w-3" />
                  </Button>
                </div>

                <div className="flex items-center space-x-1">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Play className="h-3 w-3 mr-1" />
                    Start
                  </Button>
                  // Replace lines 377-384 with this block:
                  <Button size="sm" variant="outline">
                    <ChevronsRight className="h-3 w-3" /> {/* Was StepInto */}
                  </Button>
                  <Button size="sm" variant="outline">
                    <ChevronsUp className="h-3 w-3" /> {/* Was StepOver */}
                  </Button>
                  <Button size="sm" variant="outline">
                    <ChevronsLeft className="h-3 w-3" /> {/* Was StepOut */}
                  </Button>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">Sessions</div>
                  {debugSessions.map((session) => (
                    <div key={session.id} className="flex items-center space-x-2 p-1 rounded text-sm">
                      {getDebugIcon(session.status)}
                      <span>{session.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {session.status}
                      </Badge>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">Breakpoints</div>
                  <div className="text-xs text-muted-foreground">No breakpoints set</div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="extensions" className="h-full m-0 p-0">
            <div className="p-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase">Extensions</span>
                  <Button variant="ghost" size="sm" className="w-6 h-6 p-0">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>

                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {extensions.map((extension) => (
                      <div key={extension.id} className="border rounded p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{extension.name}</div>
                            <div className="text-xs text-muted-foreground mb-1">{extension.description}</div>
                            <div className="text-xs text-muted-foreground">
                              by {extension.author} • v{extension.version}
                            </div>
                          </div>
                          <div className="flex flex-col space-y-1">
                            {extension.installed ? (
                              <Badge variant={extension.enabled ? "default" : "secondary"} className="text-xs">
                                {extension.enabled ? "Enabled" : "Disabled"}
                              </Badge>
                            ) : (
                              <Button size="sm" variant="outline" className="text-xs">
                                Install
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};