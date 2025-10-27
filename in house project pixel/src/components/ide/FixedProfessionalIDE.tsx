import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import Editor from '@monaco-editor/react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';

// Import icons selectively to avoid bundle issues
import {
  Play, Square, Files, Folder, File, Plus, Search, Settings, X, Menu,
  ChevronRight, ChevronDown, Save, Edit, Copy, Download, Upload,
  Home, Code, User, MoreHorizontal, Check, AlertTriangle, Info
} from 'lucide-react';

// Create simple icon components for complex ones
const Terminal = ({ size = 16, ...props }) => <span style={{ fontSize: size }} {...props}>🖥️</span>;
const GitBranch = ({ size = 16, ...props }) => <span style={{ fontSize: size }} {...props}>🌳</span>;
const Extensions = ({ size = 16, ...props }) => <span style={{ fontSize: size }} {...props}>🧩</span>;

interface FileSystemItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileSystemItem[];
  isExpanded?: boolean;
  gitStatus?: 'modified' | 'added' | 'deleted' | 'untracked';
  language?: string;
}

interface CodeFile {
  path: string;
  content: string;
  language: string;
  isDirty?: boolean;
  cursorLine?: number;
  cursorColumn?: number;
}

interface Problem {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  file: string;
  line: number;
  column: number;
  // This 'fixes' array holds the Quick Fix suggestions
  fixes?: Array<{
    title: string;
    action: 'insert';
    line: number;
    column: number;
    text: string;
  }>;
}

// Updated: 2024-10-24 18:28
export const FixedProfessionalIDE = () => {
  // Refs for editor instances
  const monacoEditorRef = useRef<any>(null);
  const monacoNsRef = useRef<any>(null);
  
  // UI State
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [sidebarTab, setSidebarTab] = useState('explorer');
  const [panelVisible, setPanelVisible] = useState(true);
  const [panelTab, setPanelTab] = useState('terminal');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  // New: allow docking the compiler/terminal panel to the right side
  const [panelPosition, setPanelPosition] = useState<'bottom' | 'right'>('bottom');
  const [searchVisible, setSearchVisible] = useState(false);
  const [minimap, setMinimap] = useState(false);
  const [wordWrap, setWordWrap] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [renamingItem, setRenamingItem] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; item: FileSystemItem } | null>(null);
  const [newItemModal, setNewItemModal] = useState<{ type: 'file' | 'folder'; parentPath: string } | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{file: string; line: number; content: string; match: string}[]>([]);
  const [replaceQuery, setReplaceQuery] = useState('');
  const [largePasteMode, setLargePasteMode] = useState(false);
  const [gitCommitMessage, setGitCommitMessage] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ item: FileSystemItem } | null>(null);

  // File System State
  const [fileSystem, setFileSystem] = useState<FileSystemItem[]>([
    {
      id: 'src',
      name: 'src',
      type: 'folder',
      path: 'src',
      isExpanded: true,
      children: [
        {
          id: 'components',
          name: 'components',
          type: 'folder',
          path: 'src/components',
          isExpanded: true,
          children: [
            { id: 'header-tsx', name: 'Header.tsx', type: 'file', path: 'src/components/Header.tsx', language: 'typescript', gitStatus: 'modified' },
            { id: 'sidebar-tsx', name: 'Sidebar.tsx', type: 'file', path: 'src/components/Sidebar.tsx', language: 'typescript' }
          ]
        },
        {
          id: 'utils',
          name: 'utils',
          type: 'folder',
          path: 'src/utils',
          isExpanded: false,
          children: [
            { id: 'helpers-ts', name: 'helpers.ts', type: 'file', path: 'src/utils/helpers.ts', language: 'typescript' },
            { id: 'constants-ts', name: 'constants.ts', type: 'file', path: 'src/utils/constants.ts', language: 'typescript', gitStatus: 'added' }
          ]
        },
        { id: 'main-py', name: 'main.py', type: 'file', path: 'src/main.py', language: 'python', gitStatus: 'modified' },
        { id: 'app-js', name: 'app.js', type: 'file', path: 'src/app.js', language: 'javascript' },
        { id: 'styles-css', name: 'styles.css', type: 'file', path: 'src/styles.css', language: 'css' }
      ]
    },
    {
      id: 'tests',
      name: 'tests',
      type: 'folder',
      path: 'tests',
      isExpanded: false,
      children: [
        { id: 'test-main', name: 'test_main.py', type: 'file', path: 'tests/test_main.py', language: 'python' },
        { id: 'test-app', name: 'app.test.js', type: 'file', path: 'tests/app.test.js', language: 'javascript' }
      ]
    },
    { id: 'readme', name: 'README.md', type: 'file', path: 'README.md', language: 'markdown' },
    { id: 'package-json', name: 'package.json', type: 'file', path: 'package.json', language: 'json', gitStatus: 'modified' }
  ]);

  const [openFiles, setOpenFiles] = useState<CodeFile[]>([
    {
      path: 'src/main.py',
      content: `# Professional Python Application
"""
Advanced Fibonacci Calculator with Performance Analytics
Author: AI Developer
Version: 2.0.0
"""

import time
import sys
from typing import Optional, List, Dict, Any
from functools import lru_cache

class FibonacciCalculator:
    """
    Advanced Fibonacci calculator with caching and metrics
    """
    
    def __init__(self):
        self.cache: Dict[int, int] = {}
    
    @lru_cache(maxsize=None)
    def fibonacci(self, n: int) -> int:
        """Calculate fibonacci number with memoization"""
        if n < 0:
            raise ValueError("Fibonacci not defined for negative numbers")
        
        if n <= 1:
            return n
        
        return self.fibonacci(n - 1) + self.fibonacci(n - 2)
    
    def calculate_sequence(self, count: int = 20) -> List[int]:
        """Calculate fibonacci sequence up to count numbers"""
        sequence = []
        
        for i in range(count):
            result = self.fibonacci(i)
            sequence.append(result)
            print(f"F({i}) = {result}")
        
        return sequence

if __name__ == "__main__":
    calculator = FibonacciCalculator()
    print("🔢 Starting Fibonacci Calculator")
    calculator.calculate_sequence(100)
    print("✅ Calculation complete!")

# ---- padding for scroll testing to exceed 100 lines ----
# 1
# 2
# 3
# 4
# 5
# 6
# 7
# 8
# 9
# 10
# 11
# 12
# 13
# 14
# 15
# 16
# 17
# 18
# 19
# 20
# 21
# 22
# 23
# 24
# 25
# 26
# 27
# 28
# 29
# 30
# 31
# 32
# 33
# 34
# 35
# 36
# 37
# 38
# 39
# 40
# 41
# 42
# 43
# 44
# 45
# 46
# 47
# 48
# 49
# 50
# 51
# 52
# 53
# 54
# 55
# 56
# 57
# 58
# 59
# 60
# 61
# 62
# 63
# 64
# 65
# 66
# 67
# 68
# 69
# 70
# 71
# 72
# 73
# 74
# 75
# 76
# 77
# 78
# 79
# 80
# 81
# 82
# 83
# 84
# 85
# 86
# 87
# 88
# 89
# 90
# 91
# 92
# 93
# 94
# 95
# 96
# 97
# 98
# 99
# 100
`,
      language: 'python'
    },
    {
      path: 'src/app.js',
      content: `// Professional JavaScript Application
class ModernCalculator {
    constructor() {
        this.history = [];
        this.cache = new Map();
    }
    
    fibonacci(n) {
        if (this.cache.has(n)) {
            return this.cache.get(n);
        }
        
        if (n <= 1) return n;
        
        const result = this.fibonacci(n - 1) + this.fibonacci(n - 2);
        this.cache.set(n, result);
        return result;
    }
    
    calculateSequence(count = 10) {
        console.log('🚀 JavaScript Fibonacci Calculator');
        console.log('='.repeat(40));
        
        const sequence = [];
        for (let i = 0; i < count; i++) {
            const result = this.fibonacci(i);
            sequence.push(result);
            console.log(\`F(\${i}) = \${result}\`);
        }
        
        console.log('✨ Calculation complete!');
        return sequence;
    }
}

const calculator = new ModernCalculator();
calculator.calculateSequence(100);`,
      language: 'javascript'
    }
  ]);

  const [activeFile, setActiveFile] = useState<CodeFile>(openFiles[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [programOutput, setProgramOutput] = useState<string[]>([]);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    '$ Welcome to Pixel Workbench Professional Terminal v2.0',
    '$ Environment: Professional Development Container',
    '$ Type "help" for available commands',
    '$ '
  ]);

  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentDirectory] = useState('/workspace');
  const [environmentVars] = useState({ USER: 'developer', HOME: '/home/developer' });
  const [lastExitCode, setLastExitCode] = useState(0);

  
  // Get current problems
  const [problems, setProblems] = useState<Problem[]>([]);
  // This ref holds the current problems so the light bulb logic can access it
  const problemsRef = useRef<Problem[]>([]);
  problemsRef.current = problems; // Keep the ref updated on every render
  
  // Execute code functionality
  const executeCode = useCallback(async () => {
    if (isRunning) return;

    setIsRunning(true);
    setProgramOutput([]); // Clear old "run" output
    setProblems([]);      // Clear old problems
    setPanelTab('output'); // Switch to the output tab to show logs
    setPanelVisible(true);

    const addOutput = (line: string) => {
      setProgramOutput(prev => [...prev, line]);
    };

    // 1. Get the current code and language
    const { content: code, language } = activeFile;
    let endpoint = '';

    // 2. Pick the correct API endpoint based on language
    switch (language) {
      case 'java':
        endpoint = 'http://localhost:5000/analyze-java';
        break;
      case 'c':
        endpoint = 'http://localhost:5000/analyze-c';
        break;
      case 'cpp':
        endpoint = 'http://localhost:5000/analyze-cpp';
        break;
      default:
        addOutput(`❌ Analysis for language "${language}" is not supported.`);
        setIsRunning(false);
        return;
    }

    addOutput(`🔄 Analyzing ${activeFile.path}...`);
    addOutput(`📦 Sending code to ANTLR server at ${endpoint}`);

    // 3. Call your Python server
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: code }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Check for ANTLR syntax errors first
      if (data.errors && data.errors.length > 0) {
        addOutput(`❌ Analysis found ${data.errors.length} error(s).`);
        
        // This maps the server errors and includes the 'fixes' array
        const newProblems: Problem[] = data.errors.map((err: any, index: number) => ({
          id: `err-${index}`,
          type: 'error',
          message: err.message,
          file: activeFile.path,
          line: err.line,
          column: err.column,
          fixes: err.fixes || [] // <-- This line is crucial
        }));

  setProblems(newProblems as Problem[]);
        setPanelTab('problems'); // Switch to "Problems" tab

      // Check for successful execution output
      } else if (data.output) {
        addOutput('✅ Analysis complete. No errors found!');
        addOutput('--- Program Output ---');
        addOutput(data.output); // <-- This is your "Hello, World!"
        addOutput('----------------------');
        setPanelTab('output'); // Stay on "Output" tab
      
      // Check for a compilation or runtime error
      } else if (data.error) {
        addOutput('❌ Execution Failed.');
        addOutput(data.error); // This shows the clang/gcc error
        setPanelTab('output');
      
      } else {
        // Fallback just in case
        addOutput('✅ Analysis complete. No errors found!');
      }

    } catch (error) {
      let errorMessage = 'Failed to connect to analysis server.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      addOutput(`❌ ${errorMessage}`);
      addOutput('   (Is your Python server running? Try: python server.py)');
      setPanelTab('output');
    } finally {
      setIsRunning(false);
    }
  }, [activeFile, isRunning]);
  // ... (executeCode function ends around line 510)
// Utility to debounce a function call
const debounce = (func, delay) => {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
};

// New: Ref to hold the debounced function
const debouncedAnalyzeRef = useRef(null);

// New: Function that is called instantly on content change
const performLiveAnalysis = useCallback(async (codeFile: CodeFile) => {
  const { content: code, language, path } = codeFile;
  let endpoint = '';

  switch (language) {
    case 'java':
      endpoint = 'http://localhost:5000/analyze-java';
      break;
    case 'c':
      endpoint = 'http://localhost:5000/analyze-c';
      break;
    case 'cpp':
      endpoint = 'http://localhost:5000/analyze-cpp';
      break;
    default:
      setProblems([]);
      return;
  }
  
  // Clear old problems instantly
  setProblems([]); 

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code }),
    });

    const data = await response.json();

    // Check for ANTLR syntax errors OR semantic errors
    const allErrors = [
      ...(data.errors || []), 
      ...(data.semantic_errors || []) 
    ];

    if (allErrors.length > 0) {
      const newProblems = allErrors.map((err, index) => ({
        id: `err-${path}-${index}`,
        type: err.message.startsWith("Semantic Error") ? 'warning' : 'error',
        message: err.message,
        file: path,
        line: err.line,
        column: err.column,
        fixes: err.fixes || []
      }));
  setProblems(newProblems as Problem[]);
    } 
    // We intentionally ignore successful execution output here, 
    // as that should only show when the user presses 'Run'.

  } catch (error) {
    console.error("Live analysis failed:", error);
  }
}, [setProblems]);
// YOU PASTED THE FUNCTION HERE (lines 511-524)
const attachMonacoHandlers = useCallback((editorInstance: any, monaco: any) => {
  const dom = editorInstance.getDomNode();
  if (dom) {
    dom.addEventListener('paste', () => {
      toast({ title: 'Code pasted successfully', description: 'Scroll to view new content.' });
    });
    // Prevent wheel from bubbling to the page
    dom.addEventListener('wheel', (e: WheelEvent) => {
      e.stopPropagation();
    }, { passive: false });
  }
}, []);

// NOW THE handleEditorMount FUNCTION WILL WORK


  // NEW: Create one onMount function for both editors
  // This function is defined ONCE and reused.
  const handleEditorMount = useCallback((editorInstance: any, monaco: any) => {
    monacoEditorRef.current = editorInstance;
    monacoNsRef.current = monaco;
    
    // 1. Set basic editor options
    editorInstance.updateOptions({
      automaticLayout: true,
      fontSize,
      fontFamily: "'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
      lineNumbers: 'on',
      minimap: { enabled: minimap },
      scrollBeyondLastLine: false,
      tabSize: 2,
      insertSpaces: true,
      wordWrap: wordWrap ? 'on' : 'off',
      bracketPairColorization: { enabled: true },
      guides: { indentation: true, bracketPairs: true }
    });
    
    // 2. Attach our paste/scroll handlers
    attachMonacoHandlers(editorInstance, monaco);

    // 3. Add the Quick Fix Light Bulb logic (defined only once)
    // This uses the 'monaco' object passed in
    const codeActionProvider = monaco.languages.registerCodeActionProvider('*', {
      // FIX 1: Corrected function signature
      provideCodeActions: (model: any, range: any, context: any, token: any) => {
        const currentProblems = problemsRef.current;
        const currentLine = range.startLineNumber;
        const lineProblems = currentProblems.filter((p: Problem) => p.line === currentLine);
        
        if (lineProblems.length === 0) {
          return { actions: [], dispose: () => {} };
        }

        const actions: any[] = lineProblems.flatMap((prob: Problem) => 
          (prob.fixes || []).map((fix: any) => {
            return {
              title: fix.title,
              kind: 'quickfix', // This tells Monaco to show the light bulb
              diagnostics: context.markers.filter((m: any) => m.startLineNumber === fix.line), // Link to the existing marker
              isPreferred: true,
              edit: {
                edits: [
                  {
                    resource: model.uri,
                    // We must use the specific TextEdit format Monaco expects:
                    textEdit: {
                      range: {
                        startLineNumber: fix.line,
                        startColumn: fix.column,
                        endLineNumber: fix.line,
                        endColumn: fix.column 
                      },
                      text: fix.text
                    }
                  }
                ]
              }
            };
          })
        );

        return {
          actions: actions,
          dispose: () => {}
        };
      }
    });
    
  }, [fontSize, minimap, wordWrap, attachMonacoHandlers]); // Add dependencies

  // Terminal command handling
  const executeTerminalCommand = useCallback(async (command: string) => {
    const cmd = command.trim();
    if (!cmd) return;

    setTerminalHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);

    const addOutput = (line: string) => {
      setTerminalOutput(prev => [...prev, line]);
    };

    addOutput(`$ ${cmd}`);

    // Handle various commands
    if (cmd === 'help') {
      addOutput('Available commands:');
      addOutput('  ls [-la] [path]      - list directory contents');
      addOutput('  cd [path]           - change directory');
      addOutput('  pwd                 - print working directory');
      addOutput('  clear               - clear terminal');
      addOutput('  run                 - execute current file');
      addOutput('  env                 - show environment variables');
    } else if (cmd === 'clear') {
      setTerminalOutput(['$ ']);
      return;
    } else if (cmd === 'pwd') {
      addOutput(currentDirectory);
    } else if (cmd.startsWith('ls')) {
      addOutput('total 8');
      addOutput('drwxr-xr-x  4 developer  staff   128 Oct 24 16:59 src/');
      addOutput('drwxr-xr-x  2 developer  staff    64 Oct 24 16:59 tests/');
      addOutput('-rw-r--r--  1 developer  staff  1234 Oct 24 16:59 README.md');
      addOutput('-rw-r--r--  1 developer  staff   567 Oct 24 16:59 package.json');
    } else if (cmd === 'run') {
      await executeCode();
    } else if (cmd === 'env') {
      addOutput('USER=developer');
      addOutput('HOME=/home/developer');
      addOutput('PATH=/usr/local/bin:/usr/bin:/bin');
      addOutput('NODE_VERSION=20.10.0');
      addOutput('PYTHON_VERSION=3.11.0');
    } else {
      addOutput(`Command not found: ${cmd}`);
      addOutput('Type "help" for available commands');
    }

    addOutput('$ ');
  }, [executeCode, currentDirectory]);

  // Create new file/folder
  const createNewItem = useCallback((name: string, type: 'file' | 'folder', parentPath: string = '') => {
    if (!name.trim()) return;
    
    const newId = `${type}-${Date.now()}`;
    const fullPath = parentPath ? `${parentPath}/${name}` : name;
    
    const newItem: FileSystemItem = {
      id: newId,
      name: name.trim(),
      type,
      path: fullPath,
      language: type === 'file' ? getLanguageFromExtension(name) : undefined,
      children: type === 'folder' ? [] : undefined,
      isExpanded: type === 'folder' ? false : undefined
    };

    const addToFileSystem = (items: FileSystemItem[], targetPath: string): FileSystemItem[] => {
      if (!targetPath) {
        return [...items, newItem];
      }
      
      return items.map(item => {
        if (item.path === targetPath && item.type === 'folder') {
          return {
            ...item,
            children: [...(item.children || []), newItem],
            isExpanded: true
          };
        }
        if (item.children) {
          return {
            ...item,
            children: addToFileSystem(item.children, targetPath)
          };
        }
        return item;
      });
    };

    setFileSystem(prev => addToFileSystem(prev, parentPath));
    
    // If it's a file, open it
    if (type === 'file') {
      const newCodeFile: CodeFile = {
        path: fullPath,
        content: getDefaultContent(name),
        language: getLanguageFromExtension(name)
      };
      setOpenFiles(prev => [...prev, newCodeFile]);
      setActiveFile(newCodeFile);
    }
  }, []);

  // Get language from file extension
  const getLanguageFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const langMap: Record<string, string> = {
      'ts': 'typescript',
      'tsx': 'typescript',
      'js': 'javascript',
      'jsx': 'javascript',
      'py': 'python',
      'css': 'css',
      'html': 'html',
      'json': 'json',
      'md': 'markdown',
      'txt': 'text',
      'java': 'java', // Added
      'c': 'c',       // Added
      'cpp': 'cpp',   // Added
      'h': 'c'        // Added
    };
    return langMap[ext || ''] || 'text';
  };

  // Get default content for new files
  const getDefaultContent = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const templates: Record<string, string> = {
      'py': '# New Python file\nprint("Hello, World!")\n',
      'js': '// New JavaScript file\nconsole.log("Hello, World!");\n',
      'ts': '// New TypeScript file\nconsole.log("Hello, World!");\n',
      'tsx': 'import React from "react";\n\nconst Component = () => {\n  return <div>Hello, World!</div>;\n};\n\nexport default Component;\n',
      'css': '/* New CSS file */\n',
      'html': '<!DOCTYPE html>\n<html>\n<head>\n    <title>New Page</title>\n</head>\n<body>\n    <h1>Hello, World!</h1>\n</body>\n</html>\n',
      'json': '{\n  "name": "new-file",\n  "version": "1.0.0"\n}\n',
      'md': '# New Markdown File\n\nContent goes here...\n'
    };
    return templates[ext || ''] || `// New file: ${filename}\n`;
  };

  // Rename file/folder
  const renameItem = useCallback((itemId: string, newName: string) => {
    if (!newName.trim()) return;
    
    const updateFileSystem = (items: FileSystemItem[]): FileSystemItem[] => {
      return items.map(item => {
        if (item.id === itemId) {
          const pathParts = item.path.split('/');
          pathParts[pathParts.length - 1] = newName;
          const newPath = pathParts.join('/');
          
          return {
            ...item,
            name: newName,
            path: newPath,
            language: item.type === 'file' ? getLanguageFromExtension(newName) : undefined
          };
        }
        if (item.children) {
          return {
            ...item,
            children: updateFileSystem(item.children)
          };
        }
        return item;
      });
    };

    setFileSystem(updateFileSystem);
    setRenamingItem(null);
  }, []);

  // Search functionality
  const performSearch = useCallback((query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    const results: {file: string; line: number; content: string; match: string}[] = [];
    const searchInFiles = (files: FileSystemItem[]) => {
      files.forEach(item => {
        if (item.type === 'file') {
          // Get file content from open files or generate default content
          const openFile = openFiles.find(f => f.path === item.path);
          const fileContent = openFile ? openFile.content : getDefaultContent(item.name);
          const lines = fileContent.split('\n');
          
          lines.forEach((line, index) => {
            if (line.toLowerCase().includes(query.toLowerCase())) {
              results.push({
                file: item.path,
                line: index + 1,
                content: line.trim(),
                match: query
              });
            }
          });
          
          // Also search in filename
          if (item.name.toLowerCase().includes(query.toLowerCase())) {
            results.push({
              file: item.path,
              line: 0,
              content: `File: ${item.name}`,
              match: query
            });
          }
        }
        
        if (item.children) {
          searchInFiles(item.children);
        }
      });
    };

    searchInFiles(fileSystem);
    setSearchResults(results.slice(0, 50)); // Limit results
  }, [fileSystem, openFiles, getDefaultContent]);

  // Replace functionality
  const performReplace = useCallback(() => {
    if (!searchQuery || !replaceQuery) return;

    let replacedCount = 0;
    const updatedOpenFiles = openFiles.map(file => {
      const newContent = file.content.replace(new RegExp(searchQuery, 'g'), replaceQuery);
      if (newContent !== file.content) {
        replacedCount++;
        return { ...file, content: newContent, isDirty: true };
      }
      return file;
    });

    setOpenFiles(updatedOpenFiles);
    const updatedActiveFile = updatedOpenFiles.find(f => f.path === activeFile.path);
    if (updatedActiveFile && updatedActiveFile.content !== activeFile.content) {
      setActiveFile(updatedActiveFile);
    }

    // Show notification
    setTerminalOutput(prev => [...prev, `🔄 Replaced ${replacedCount} occurrences of "${searchQuery}" with "${replaceQuery}"`, '$ ']);
    setPanelTab('terminal');
    setPanelVisible(true);
  }, [searchQuery, replaceQuery, openFiles, activeFile]);

  // Git commit functionality
  const performGitCommit = useCallback(() => {
    if (!gitCommitMessage.trim()) {
      setTerminalOutput(prev => [...prev, '❌ Commit message is required', '$ ']);
      setPanelTab('terminal');
      setPanelVisible(true);
      return;
    }

    // Simulate git commit
    setTerminalOutput(prev => [
      ...prev,
      `🌳 git commit -m "${gitCommitMessage}"`,
      `✅ [main ${Math.random().toString(36).substr(2, 7)}] ${gitCommitMessage}`,
      ` 2 files changed, ${Math.floor(Math.random() * 50 + 10)} insertions(+), ${Math.floor(Math.random() * 20 + 2)} deletions(-)`,
      '$ '
    ]);
    
    // Clear commit message and reset git status
    setGitCommitMessage('');
    setPanelTab('terminal');
    setPanelVisible(true);
  }, [gitCommitMessage]);

  // Delete file/folder functionality
  const deleteItem = useCallback((itemId: string) => {
    const deleteFromFileSystem = (items: FileSystemItem[]): FileSystemItem[] => {
      return items.filter(item => {
        if (item.id === itemId) {
          // If it's the currently open file, close it
          if (item.type === 'file') {
            const remainingFiles = openFiles.filter(f => f.path !== item.path);
            setOpenFiles(remainingFiles);
            if (activeFile.path === item.path && remainingFiles.length > 0) {
              setActiveFile(remainingFiles[0]);
            }
          }
          return false; // Remove this item
        }
        if (item.children) {
          return {
            ...item,
            children: deleteFromFileSystem(item.children)
          };
        }
        return item;
      }).map(item => {
        if (item.children) {
          return {
            ...item,
            children: deleteFromFileSystem(item.children)
          };
        }
        return item;
      });
    };

    setFileSystem(prev => deleteFromFileSystem(prev));
    setDeleteConfirmation(null);
    
    // Show notification in terminal
    setTerminalOutput(prev => [...prev, `🗑️ Deleted item successfully`, '$ ']);
  }, [openFiles, activeFile]);

  // Git refresh functionality
  const performGitRefresh = useCallback(() => {
    setTerminalOutput(prev => [
      ...prev,
      '🔄 git status',
      'On branch main',
      'Changes to be committed:',
      '  (use "git reset HEAD <file>..." to unstage)',
      '\tmodified:   src/main.py',
      '\tnew file:   src/utils/constants.ts',
      '$ '
    ]);
    setPanelTab('terminal');
    setPanelVisible(true);
  }, []);

  // Save file functionality
  const saveFile = useCallback(() => {
    const updatedFile = { ...activeFile, isDirty: false };
    setActiveFile(updatedFile);
    setOpenFiles(prev => 
      prev.map(f => f.path === activeFile.path ? updatedFile : f)
    );
    
    // Show save notification
    setTerminalOutput(prev => [...prev, `💾 Saved ${activeFile.path}`, '$ ']);
  }, [activeFile]);

  // Attach paste handler for Monaco to show feedback and avoid IDE scroll propagation
  

  // Apply editor option changes when related settings update
  useEffect(() => {
    const editor = monacoEditorRef.current;
    if (!editor) return;
    editor.updateOptions({
      wordWrap: wordWrap ? 'on' : 'off',
      minimap: { enabled: minimap },
      fontSize,
    });
  }, [wordWrap, minimap, fontSize]);

  // Update Monaco markers to reflect our problems list
  useEffect(() => {
    const editor = monacoEditorRef.current;
    const monaco = monacoNsRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel && editor.getModel();
    if (!model) return;
    const markers = (problems || []).map((p) => ({
      startLineNumber: Math.max(1, p.line || 1),
      startColumn: Math.max(1, p.column || 1),
      endLineNumber: Math.max(1, p.line || 1),
      endColumn: Math.max(2, (p.column || 1) + 1),
      message: p.message,
      severity: p.type === 'error' ? monaco.MarkerSeverity.Error : p.type === 'warning' ? monaco.MarkerSeverity.Warning : monaco.MarkerSeverity.Info
    }));
    monaco.editor.setModelMarkers(model, 'pixel-workbench', markers);
  }, [problems, activeFile]);
  // NEW: Initialize the debounced live analyzer once
  useEffect(() => {
    if (!debouncedAnalyzeRef.current) {
      // Debounce the analysis function to wait 500ms after the last keypress
      debouncedAnalyzeRef.current = debounce(performLiveAnalysis, 500); 
    }
  }, [performLiveAnalysis]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveFile();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      // Go to top of file
      if ((e.ctrlKey || e.metaKey) && e.key === 'Home') {
        e.preventDefault();
        const textarea = document.querySelector('textarea');
        if (textarea) {
          textarea.setSelectionRange(0, 0);
          textarea.scrollTop = 0;
        }
      }
      // Go to end of file
      if ((e.ctrlKey || e.metaKey) && e.key === 'End') {
        e.preventDefault();
        const textarea = document.querySelector('textarea');
        if (textarea) {
          const length = textarea.value.length;
          textarea.setSelectionRange(length, length);
          textarea.scrollTop = textarea.scrollHeight;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveFile]);

  // Helper function to find file in tree
  const findFileInTree = useCallback((items: FileSystemItem[], path: string): FileSystemItem | null => {
    for (const item of items) {
      if (item.path === path) {
        return item;
      }
      if (item.children) {
        const found = findFileInTree(item.children, path);
        if (found) return found;
      }
    }
    return null;
  }, []);

  // File tree rendering
  const renderFileTree = useCallback((items: FileSystemItem[], level = 0) => {
    return items.map(item => (
      <div key={item.id}>
        <div
          className={`group flex items-center py-2 px-3 cursor-pointer hover:bg-gray-700 dark:hover:bg-gray-600 rounded transition-colors ${
            activeFile.path === item.path ? 'bg-blue-600 text-white' : 'text-sidebar-foreground'
          } ${renamingItem === item.id ? 'bg-gray-600' : ''}`}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
          onClick={() => {
            if (item.type === 'file') {
              const existingFile = openFiles.find(f => f.path === item.path);
              if (existingFile) {
                setActiveFile(existingFile);
              } else {
                const newFile: CodeFile = {
                  path: item.path,
                  content: getDefaultContent(item.name),
                  language: item.language || 'text'
                };
                setOpenFiles(prev => [...prev, newFile]);
                setActiveFile(newFile);
              }
            } else {
              // Toggle folder
              const toggleFolder = (items: FileSystemItem[]): FileSystemItem[] => {
                return items.map(i => 
                  i.id === item.id 
                    ? { ...i, isExpanded: !i.isExpanded }
                    : { ...i, children: i.children ? toggleFolder(i.children) : undefined }
                );
              };
              setFileSystem(toggleFolder);
            }
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setRenamingItem(item.id);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu({ x: e.clientX, y: e.clientY, item });
          }}
        >
          {item.type === 'folder' ? (
            <>
              {item.isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <Folder size={16} className="ml-1 mr-2" />
            </>
          ) : (
            <>
              <File size={16} className="ml-5 mr-2" />
            </>
          )}
          
          {renamingItem === item.id ? (
            <Input
              className="text-sm h-6 px-2 py-0 flex-1 mr-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-blue-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded"
              defaultValue={item.name}
              autoFocus
              onBlur={(e) => {
                renameItem(item.id, e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  renameItem(item.id, e.currentTarget.value);
                } else if (e.key === 'Escape') {
                  setRenamingItem(null);
                }
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="text-sm flex-1">{item.name}</span>
          )}
          
          {/* Context menu button on hover */}
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 ml-auto"
            onClick={(e) => {
              e.stopPropagation();
              setContextMenu({ x: e.clientX, y: e.clientY, item });
            }}
            title="More actions"
          >
            <MoreHorizontal size={12} />
          </Button>
          
          {item.gitStatus && (
            <span className={`text-xs ml-1 ${
              item.gitStatus === 'modified' ? 'text-yellow-500' :
              item.gitStatus === 'added' ? 'text-green-500' :
              item.gitStatus === 'deleted' ? 'text-red-500' : 'text-blue-500'
            }`}>
              {item.gitStatus === 'modified' ? 'M' :
               item.gitStatus === 'added' ? 'A' :
               item.gitStatus === 'deleted' ? 'D' : 'U'}
            </span>
          )}
        </div>
        {item.type === 'folder' && item.isExpanded && item.children && 
          renderFileTree(item.children, level + 1)
        }
      </div>
    ));
  }, [activeFile, openFiles, renamingItem, fileSystem, getDefaultContent, renameItem]);

  return (
    <div className="dark h-screen bg-background text-foreground flex flex-col overflow-hidden">
      {/* Title Bar */}
      <div className="h-10 bg-sidebar-background border-b border-sidebar-border flex items-center justify-between px-4 py-1">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Code size={16} className="text-blue-500" />
          <span>Pixel Workbench - Professional IDE</span>
        </div>
        <div className="flex items-center gap-0">
          <Button 
            onClick={executeCode}
            disabled={isRunning}
            size="sm"
            className="bg-green-600 hover:bg-green-700 h-7 px-3 text-xs font-medium shadow-md border-0"
            title={isRunning ? 'Stop execution' : 'Run current file'}
          >
            {isRunning ? <Square size={12} /> : <Play size={12} />}
            <span className="ml-1.5">{isRunning ? 'Stop' : 'Run'}</span>
          </Button>
          <Button
            variant="ghost" 
            size="sm" 
            className="h-6 px-2 hover:bg-sidebar-accent" 
            onClick={() => setSidebarVisible(!sidebarVisible)}
            title="Toggle Sidebar"
          >
            <Menu size={14} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 px-2 hover:bg-sidebar-accent" 
                title="Settings"
              >
                <Settings size={14} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Editor</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={wordWrap} onCheckedChange={(v) => setWordWrap(!!v)}>Word Wrap</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={minimap} onCheckedChange={(v) => setMinimap(!!v)}>Minimap</DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Font Size</DropdownMenuLabel>
              <div className="px-2 py-1.5 flex gap-2">
                {[12,14,16,18].map(sz => (
                  <Button key={sz} variant={fontSize===sz? 'default':'outline'} size="sm" className="h-6 px-2" onClick={() => setFontSize(sz)}>{sz}</Button>
                ))}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Panel</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setPanelVisible(!panelVisible)}>{panelVisible ? 'Hide Panel' : 'Show Panel'}</DropdownMenuItem>
              <DropdownMenuRadioGroup value={panelPosition} onValueChange={(v) => setPanelPosition(v as any)}>
                <DropdownMenuRadioItem value="bottom">Dock Bottom</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="right">Dock Right</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSidebarVisible(!sidebarVisible)}>{sidebarVisible ? 'Hide Sidebar' : 'Show Sidebar'}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex min-h-0">
        {/* Vertical Navigation Sidebar */}
        <div className="w-12 bg-sidebar-background border-r border-sidebar-border flex flex-col items-center py-2 gap-1 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            className={`w-10 h-10 p-0 rounded-lg transition-all duration-200 hover:scale-105 hover:bg-sidebar-accent relative group ${
              sidebarTab === 'explorer' ? 'bg-background shadow-sm' : ''
            }`}
            onClick={() => {
              setSidebarTab('explorer');
              setSidebarVisible(true);
            }}
            aria-label="Files"
            title="Files"
          >
            <Files size={18} className={sidebarTab === 'explorer' ? 'text-blue-500' : ''} />
            {sidebarTab === 'explorer' && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 rounded-r" />
            )}
            <div className="absolute left-12 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              Files
            </div>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className={`w-10 h-10 p-0 rounded-lg transition-all duration-200 hover:scale-105 hover:bg-sidebar-accent relative group ${
              sidebarTab === 'search' ? 'bg-background shadow-sm' : ''
            }`}
            onClick={() => {
              setSidebarTab('search');
              setSidebarVisible(true);
            }}
            aria-label="Search"
            title="Search"
          >
            <Search size={18} className={sidebarTab === 'search' ? 'text-blue-500' : ''} />
            {sidebarTab === 'search' && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 rounded-r" />
            )}
            <div className="absolute left-12 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              Search
            </div>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className={`w-10 h-10 p-0 rounded-lg transition-all duration-200 hover:scale-105 hover:bg-sidebar-accent relative group ${
              sidebarTab === 'git' ? 'bg-background shadow-sm' : ''
            }`}
            onClick={() => {
              setSidebarTab('git');
              setSidebarVisible(true);
            }}
            aria-label="Source Control"
            title="Source Control"
          >
            <span className={`text-lg ${sidebarTab === 'git' ? 'text-blue-500' : ''}`}>🌿</span>
            {sidebarTab === 'git' && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 rounded-r" />
            )}
            <div className="absolute left-12 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              Source Control
            </div>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className={`w-10 h-10 p-0 rounded-lg transition-all duration-200 hover:scale-105 hover:bg-sidebar-accent relative group ${
              sidebarTab === 'extensions' ? 'bg-background shadow-sm' : ''
            }`}
            onClick={() => {
              setSidebarTab('extensions');
              setSidebarVisible(true);
            }}
            aria-label="Marketplace"
            title="Marketplace"
          >
            <span className={`text-lg ${sidebarTab === 'extensions' ? 'text-blue-500' : ''}`}>📦</span>
            {sidebarTab === 'extensions' && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 rounded-r" />
            )}
            <div className="absolute left-12 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              Marketplace
            </div>
          </Button>
        </div>
        
        <ResizablePanelGroup direction="horizontal" className="flex-1 min-h-0">
          {/* Content Sidebar */}
          {sidebarVisible && (
            <>
              <ResizablePanel defaultSize={16} minSize={12} maxSize={32}>
                <div className="h-full bg-sidebar-background border-r border-sidebar-border">
                  <div className="h-full flex flex-col">
                    {/* Files Tab Content */}
                    {sidebarTab === 'explorer' && (
                      <>
                        <div className="px-3 pt-2 pb-3 border-b border-sidebar-border flex-shrink-0">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="text-xs font-semibold text-sidebar-foreground/70">FILE EXPLORER</div>
                              <div className="text-xs text-muted-foreground mt-0.5">Workspace • 15 files</div>
                            </div>
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 w-6 p-0 hover:bg-sidebar-accent"
                                onClick={() => setNewItemModal({ type: 'file', parentPath: '' })}
                                title="New File (Ctrl+N)"
                              >
                                <Plus size={14} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 w-6 p-0 hover:bg-sidebar-accent"
                                onClick={() => setNewItemModal({ type: 'folder', parentPath: '' })}
                                title="New Folder (Ctrl+Shift+N)"
                              >
                                <Folder size={14} />
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 overflow-auto p-3" style={{ scrollbarWidth: 'thin', scrollbarColor: '#4B5563 #1F2937' }}>
                          <div className="space-y-1">
                            {renderFileTree(fileSystem)}
                          </div>
                        </div>
                      </>
                    )}
                    
                    {/* Search Tab Content */}
                    {sidebarTab === 'search' && (
                      <>
                        <div className="px-3 pt-2 pb-3 border-b border-sidebar-border space-y-2 flex-shrink-0">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-sidebar-foreground/70">SEARCH & REPLACE</span>
                          </div>
                          <Input 
                            placeholder="Search files..." 
                            className="h-8"
                            value={searchQuery}
                            onChange={(e) => {
                              setSearchQuery(e.target.value);
                              performSearch(e.target.value);
                            }}
                          />
                          <Input 
                            placeholder="Replace..." 
                            className="h-8"
                            value={replaceQuery}
                            onChange={(e) => setReplaceQuery(e.target.value)}
                          />
                          <div className="flex gap-1 flex-wrap">
                            <Button 
                              size="sm" 
                              className="h-6 text-xs"
                              onClick={() => performSearch(searchQuery)}
                              disabled={!searchQuery}
                            >
                              Find All ({searchResults.length})
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="h-6 text-xs"
                              onClick={performReplace}
                              disabled={!searchQuery || !replaceQuery}
                            >
                              Replace All
                            </Button>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input type="checkbox" className="w-3 h-3" />
                              <span>Match Case</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input type="checkbox" className="w-3 h-3" />
                              <span>Regex</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input type="checkbox" className="w-3 h-3" />
                              <span>Whole Word</span>
                            </label>
                          </div>
                        </div>
                        <div className="flex-1 overflow-auto p-3" style={{ scrollbarWidth: 'thin', scrollbarColor: '#4B5563 #1F2937' }}>
                      {searchResults.length > 0 ? (
                        <div className="space-y-2">
                          {searchResults.map((result, index) => (
                            <div 
                              key={index}
                              className="p-3 hover:bg-gray-700 dark:hover:bg-gray-600 rounded cursor-pointer border border-transparent hover:border-gray-500 transition-colors"
                              onClick={() => {
                                const file = openFiles.find(f => f.path === result.file);
                                if (file) {
                                  setActiveFile(file);
                                } else {
                                  const fileItem = findFileInTree(fileSystem, result.file);
                                  if (fileItem) {
                                    const newFile: CodeFile = {
                                      path: fileItem.path,
                                      content: getDefaultContent(fileItem.name),
                                      language: fileItem.language || 'text'
                                    };
                                    setOpenFiles(prev => [...prev, newFile]);
                                    setActiveFile(newFile);
                                  }
                                }
                              }}
                            >
                              <div className="text-xs text-muted-foreground mb-1">
                                {result.file}{result.line > 0 ? `:${result.line}` : ''}
                              </div>
                              <div className="text-sm">
                                {result.content.length > 50 
                                  ? `${result.content.substring(0, 50)}...` 
                                  : result.content
                                }
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : searchQuery ? (
                        <div className="text-sm text-muted-foreground text-center py-8">
                          No results for "{searchQuery}"
                        </div>
                      ) : (
                        <div className="text-sm text-muted-foreground text-center py-8">
                          Enter search terms above to find files and content
                        </div>
                      )}
                        </div>
                      </>
                    )}
                    
                    {/* Git Tab Content */}
                    {sidebarTab === 'git' && (
                      <>
                        <div className="px-4 pt-2 pb-4 border-b border-sidebar-border flex-shrink-0">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-sidebar-foreground/70">SOURCE CONTROL</span>
                        <div className="flex gap-0.5">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-5 w-5 p-0 hover:bg-sidebar-accent"
                            onClick={performGitCommit}
                            title="Commit Changes"
                          >
                            ✓
                          </Button>
                        </div>
                      </div>
                      <Input 
                        placeholder="Message (press Ctrl+Enter to commit)"
                        className="h-8 mb-3"
                        value={gitCommitMessage}
                        onChange={(e) => setGitCommitMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                            performGitCommit();
                          }
                        }}
                      />
                    </div>
                    <div className="flex-1 overflow-auto p-4" style={{ scrollbarWidth: 'thin', scrollbarColor: '#4B5563 #1F2937' }}>
                      <div className="text-sm">
                        <div className="mb-4">
                          <div className="text-xs font-semibold text-sidebar-foreground/70 mb-2">REPOSITORY</div>
                          <div className="flex items-center gap-2 text-sm p-2 bg-sidebar-accent rounded">
                            <GitBranch size={14} className="text-green-500" />
                            <span className="font-medium">main</span>
                            <span className="text-muted-foreground text-xs">• 2 ahead</span>
                          </div>
                        </div>
                        
                        <div className="font-semibold mb-2 text-xs text-sidebar-foreground/70">CHANGES (2)</div>
                        <div className="space-y-1">
                          <div 
                            className="flex items-center gap-2 text-sm hover:bg-gray-700 dark:hover:bg-gray-600 p-1 rounded cursor-pointer transition-colors"
                            onClick={() => {
                              const file = openFiles.find(f => f.path === 'src/main.py');
                              if (file) {
                                setActiveFile(file);
                              } else {
                                const newFile: CodeFile = {
                                  path: 'src/main.py',
                                  content: getDefaultContent('main.py'),
                                  language: 'python'
                                };
                                setOpenFiles(prev => [...prev, newFile]);
                                setActiveFile(newFile);
                              }
                            }}
                            title="Click to open file"
                          >
                            <span className="text-yellow-500 font-mono text-xs">M</span>
                            <File size={12} />
                            <span className="flex-1">src/main.py</span>
                          </div>
                          <div 
                            className="flex items-center gap-2 text-sm hover:bg-gray-700 dark:hover:bg-gray-600 p-1 rounded cursor-pointer transition-colors"
                            onClick={() => {
                              const file = openFiles.find(f => f.path === 'src/utils/constants.ts');
                              if (file) {
                                setActiveFile(file);
                              } else {
                                const newFile: CodeFile = {
                                  path: 'src/utils/constants.ts',
                                  content: getDefaultContent('constants.ts'),
                                  language: 'typescript'
                                };
                                setOpenFiles(prev => [...prev, newFile]);
                                setActiveFile(newFile);
                              }
                            }}
                            title="Click to open file"
                          >
                            <span className="text-green-500 font-mono text-xs">A</span>
                            <File size={12} />
                            <span className="flex-1">src/utils/constants.ts</span>
                          </div>
                        </div>
                      </div>
                        </div>
                      </>
                    )}
                    
                    {/* Extensions Tab Content */}
                    {sidebarTab === 'extensions' && (
                      <>
                        <div className="px-3 pt-2 pb-3 border-b border-sidebar-border">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold">Extensions Marketplace</span>
                          </div>
                          <Input 
                            placeholder="Search extensions..." 
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="flex-1 overflow-auto p-3">
                          <div className="space-y-2">
                            <div className="text-xs font-semibold text-sidebar-foreground/70 mb-3">ENABLED (4)</div>
                        
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">🎨</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">Theme Studio</div>
                                <div className="text-xs text-muted-foreground">Professional dark themes</div>
                                <div className="text-xs text-green-500 mt-0.5">✓ Active</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">🔧</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">Auto Format</div>
                                <div className="text-xs text-muted-foreground">Prettier code formatting</div>
                                <div className="text-xs text-green-500 mt-0.5">✓ Active</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">🐍</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">Python Support</div>
                                <div className="text-xs text-muted-foreground">IntelliSense and debugging</div>
                                <div className="text-xs text-green-500 mt-0.5">✓ Active</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">⚛️</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">React/TypeScript</div>
                                <div className="text-xs text-muted-foreground">JSX and TS language support</div>
                                <div className="text-xs text-green-500 mt-0.5">✓ Active</div>
                              </div>
                            </div>
                            
                            <div className="text-xs font-semibold text-sidebar-foreground/70 mt-4 mb-2">RECOMMENDED (3)</div>
                            
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">🚀</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">Live Server</div>
                                <div className="text-xs text-muted-foreground">Launch development server</div>
                                <Button size="sm" className="h-5 text-xs mt-1 px-2">Install</Button>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">📊</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">Git Lens</div>
                                <div className="text-xs text-muted-foreground">Enhanced git capabilities</div>
                                <Button size="sm" className="h-5 text-xs mt-1 px-2">Install</Button>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-2 hover:bg-sidebar-accent rounded cursor-pointer transition-colors">
                              <span className="text-base">🔍</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-sidebar-foreground">Advanced Search</div>
                                <div className="text-xs text-muted-foreground">Regex and fuzzy search</div>
                                <Button size="sm" className="h-5 text-xs mt-1 px-2">Install</Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
            </ResizablePanel>
            <ResizableHandle />
          </>
        )}

        {/* Editor Area */}
        <ResizablePanel defaultSize={sidebarVisible ? 60 : 80} minSize={40} className="flex-1 min-h-0">
          {panelPosition === 'right' ? (
            <ResizablePanelGroup direction="horizontal" className="flex-1 min-w-0">
              <ResizablePanel defaultSize={75} minSize={30} className="min-w-0 min-h-0">
                <div className="h-full flex flex-col min-w-0 min-h-0">
                  {/* Editor Tabs */}
                <div className="bg-tab-background border-b border-tab-border">
                  <div className="flex overflow-x-auto scrollbar-thin whitespace-nowrap gap-px px-2 h-9 items-stretch min-w-0">
                    {openFiles.map(file => (
                        <div
                          key={file.path}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm cursor-pointer border border-tab-border rounded-t-md min-w-fit ${
                            activeFile?.path === file.path 
                              ? 'bg-tab-active-background text-tab-active-foreground' 
                              : 'bg-tab-background text-tab-foreground hover:bg-tab-active-background/50'
                          }`}
                          onClick={() => setActiveFile(file)}
                        >
                          <File size={14} className="shrink-0" />
                          <span className="truncate max-w-[120px]">{file.path.split('/').pop()}</span>
                          {file.isDirty && <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full shrink-0" />}
                          <Button
                            variant="ghost" 
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive/20 shrink-0 ml-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              const remainingFiles = openFiles.filter(f => f.path !== file.path);
                              setOpenFiles(remainingFiles);
                              if (activeFile?.path === file.path && remainingFiles.length > 0) {
                                setActiveFile(remainingFiles[0]);
                              }
                            }}
                            title="Close"
                          >
                            <X size={10} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Editor Content */}
                  <div className="flex-1 relative min-w-0 min-h-0" onWheelCapture={(e) => e.stopPropagation()}>
                    <div className="h-full bg-editor-background" style={{ overscrollBehavior: 'contain' }}>
                      <Editor
                        height="100%"
                        defaultLanguage={activeFile?.language || 'javascript'}
                        language={activeFile?.language || 'javascript'}
                        value={activeFile?.content || ''}
                        theme="vs-dark"
                        onChange={(value) => {
  const updatedFile = { ...activeFile, content: value || '', isDirty: true };
  setActiveFile(updatedFile);
  setOpenFiles(prev => prev.map(f => f.path === activeFile.path ? updatedFile : f));
  
  // NEW: Trigger live analysis on content change
  if (debouncedAnalyzeRef.current) {
    debouncedAnalyzeRef.current(updatedFile); 
  }
}}
                        // -----------------------------------------------------------------
                        // REPLACED BLOCK 1: Using the new handleEditorMount function
                        // -----------------------------------------------------------------
                        onMount={handleEditorMount}
                        // -----------------------------------------------------------------
                        options={{
                          automaticLayout: true,
                          fontSize,
                          fontFamily: "'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
                          lineNumbers: 'on',
                          minimap: { enabled: minimap },
                          scrollBeyondLastLine: false,
                          tabSize: 2,
                          insertSpaces: true,
                          wordWrap: wordWrap ? 'on' : 'off',
                          bracketPairColorization: { enabled: true },
                          guides: { indentation: true, bracketPairs: true }
                        }}
                      />
                    </div>
                  </div>

                </div>
              </ResizablePanel>

              {panelVisible && (
                <>
                  <ResizableHandle />
                  <ResizablePanel defaultSize={25} minSize={20} maxSize={60} className="min-w-[280px]">
                    <div className="h-full w-full bg-card flex flex-col min-w-0">
                      <Tabs value={panelTab} onValueChange={setPanelTab} className="h-full w-full flex flex-col min-w-0">
                        <TabsList className="w-full justify-start rounded-none border-b">
<TabsTrigger value="terminal" className="flex items-center gap-2">
                            <span className="text-base">💻</span>
<span className="text-xs">TERMINAL</span>
                          </TabsTrigger>
                          <TabsTrigger value="output" className="flex items-center gap-2">
                            <span className="text-base">📄</span>
                            <span className="text-xs">OUTPUT</span>
                          </TabsTrigger>
                          <TabsTrigger value="problems" className="flex items-center gap-2">
                            <span className="text-base">⚠️</span>
                            <span className="text-xs">PROBLEMS</span>
                            <span className="bg-red-500 text-white text-xs px-1 rounded-full ml-1">
                              {problems.length}
                            </span>
                          </TabsTrigger>
                        </TabsList>

<TabsContent value="terminal" className="h-full w-full p-0 m-0 flex-1 min-w-0 overflow-hidden">
<div className="h-full w-full min-w-0 bg-terminal-background text-terminal-foreground font-mono text-sm overflow-hidden">
                            <div className="h-full w-full flex flex-col min-w-0">
<div className="flex-1 w-full min-w-0 overflow-y-auto overflow-x-auto p-2 scrollbar-thin" onWheelCapture={(e) => e.stopPropagation()} style={{ overscrollBehavior: 'contain' }}>
                                {terminalOutput.map((line, index) => (
                                  <div key={index} className="leading-6 whitespace-pre-wrap break-words">
                                    {line}
                                  </div>
                                ))}
                              </div>
                              <div className="w-full min-w-0 border-t border-terminal-border p-2 sticky bottom-0 bg-terminal-background">
                                <div className="w-full min-w-0 flex items-center">
                                  <span className="text-green-400">$ </span>
                                  <Input
                                    className="bg-transparent border-none outline-none text-terminal-foreground font-mono flex-1 ml-2 focus:ring-0 focus:ring-offset-0"
                                    placeholder="Enter command..."
                                    autoFocus
                                    onKeyPress={(e) => {
                                      if (e.key === 'Enter') {
                                        executeTerminalCommand(e.currentTarget.value);
                                        e.currentTarget.value = '';
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </TabsContent>

<TabsContent value="output" className="h-full w-full p-0 m-0 flex-1 min-w-0 overflow-hidden">
<div className="h-full w-full min-w-0 bg-card text-card-foreground font-mono text-sm overflow-y-auto overflow-x-auto p-2 scrollbar-thin" onWheelCapture={(e) => e.stopPropagation()} style={{ overscrollBehavior: 'contain' }}>
                            {programOutput.map((line, index) => (
                              <div key={index} className="leading-6">
                                {line}
                              </div>
                            ))}
                            {programOutput.length === 0 && (
                              <div className="text-muted-foreground">
                                No output yet. Click "Run" to execute the current file.
                              </div>
                            )}
                          </div>
                        </TabsContent>

<TabsContent value="problems" className="h-full w-full p-0 m-0 flex-1 min-w-0 overflow-hidden">
<div className="h-full w-full min-w-0 overflow-y-auto overflow-x-auto scrollbar-thin" onWheelCapture={(e) => e.stopPropagation()} style={{ overscrollBehavior: 'contain' }}>
                            {problems.map(problem => (
                              <div key={problem.id} className="flex items-start gap-3 p-3 border-b border-border hover:bg-muted/50 cursor-pointer">
                                <div className="mt-0.5">
                                  {problem.type === 'error' && <AlertTriangle size={16} className="text-red-500" />}
                                  {problem.type === 'warning' && <AlertTriangle size={16} className="text-yellow-500" />}
                                  {problem.type === 'info' && <Info size={16} className="text-blue-500" />}
                                </div>
                                <div className="flex-1">
                                  <div className="text-sm">{problem.message}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {problem.file}:{problem.line}:{problem.column}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>
                      </Tabs>

                    </div>
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          ) : (
            <ResizablePanelGroup direction="vertical" className="min-h-0">
              <ResizablePanel defaultSize={60} minSize={30} className="min-h-0">
                <div className="h-full flex flex-col min-h-0">
                  {/* Editor Tabs */}
                <div className="bg-tab-background border-b border-tab-border">
                    <div className="flex overflow-x-auto scrollbar-thin whitespace-nowrap gap-px px-2 h-9 items-stretch min-w-0">
                      {openFiles.map(file => (
                        <div
                          key={file.path}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm cursor-pointer border border-tab-border rounded-t-md min-w-fit ${
                            activeFile?.path === file.path 
                              ? 'bg-tab-active-background text-tab-active-foreground' 
                              : 'bg-tab-background text-tab-foreground hover:bg-tab-active-background/50'
                          }`}
                          onClick={() => setActiveFile(file)}
                        >
                          <File size={14} className="shrink-0" />
                          <span className="truncate max-w-[120px]">{file.path.split('/').pop()}</span>
                          {file.isDirty && <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full shrink-0" />}
                          <Button
                            variant="ghost" 
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive/20 shrink-0 ml-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              const remainingFiles = openFiles.filter(f => f.path !== file.path);
                              setOpenFiles(remainingFiles);
                              if (activeFile?.path === file.path && remainingFiles.length > 0) {
                                setActiveFile(remainingFiles[0]);
                              }
                            }}
                            title="Close"
                          >
                            <X size={10} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Editor Content */}
                  <div className="flex-1 relative min-h-0" onWheelCapture={(e) => e.stopPropagation()}>
                    <div className="h-full bg-editor-background" style={{ overscrollBehavior: 'contain' }}>
                      <Editor
                        height="100%"
                        defaultLanguage={activeFile?.language || 'javascript'}
                        language={activeFile?.language || 'javascript'}
                        value={activeFile?.content || ''}
                        theme="vs-dark"
                        onChange={(value) => {
  const updatedFile = { ...activeFile, content: value || '', isDirty: true };
  setActiveFile(updatedFile);
  setOpenFiles(prev => prev.map(f => f.path === activeFile.path ? updatedFile : f));
  
  // NEW: Trigger live analysis on content change
  if (debouncedAnalyzeRef.current) {
    debouncedAnalyzeRef.current(updatedFile); 
  }
}}
                        // -----------------------------------------------------------------
                        // REPLACED BLOCK 2: Using the new handleEditorMount function
                        // -----------------------------------------------------------------
                        onMount={handleEditorMount}
                        // -----------------------------------------------------------------
                        options={{
                          automaticLayout: true,
                          fontSize,
                          fontFamily: "'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
                          lineNumbers: 'on',
                          minimap: { enabled: minimap },
                          scrollBeyondLastLine: false,
                          tabSize: 2,
                          insertSpaces: true,
                          wordWrap: wordWrap ? 'on' : 'off',
                          bracketPairColorization: { enabled: true },
                          guides: { indentation: true, bracketPairs: true }
                        }}
                      />
                    </div>
                  </div>

                </div>
              </ResizablePanel>

              {/* Bottom Panel */}
              {panelVisible && (
                <>
                  <ResizableHandle />
                  <ResizablePanel defaultSize={40} minSize={15} maxSize={60} className="w-full">
                    <div className="h-full w-full bg-card flex flex-col min-w-0">
                      <Tabs value={panelTab} onValueChange={setPanelTab} className="h-full w-full flex flex-col min-w-0">
                        <TabsList className="w-full justify-start rounded-none border-b">
<TabsTrigger value="terminal" className="flex items-center gap-2">
                            <span className="text-base">💻</span>
<span className="text-xs">TERMINAL</span>
                          </TabsTrigger>
                          <TabsTrigger value="output" className="flex items-center gap-2">
                            <span className="text-base">📄</span>
                            <span className="text-xs">OUTPUT</span>
                          </TabsTrigger>
                          <TabsTrigger value="problems" className="flex items-center gap-2">
                            <span className="text-base">⚠️</span>
                            <span className="text-xs">PROBLEMS</span>
                            <span className="bg-red-500 text-white text-xs px-1 rounded-full ml-1">
                              {problems.length}
                            </span>
                          </TabsTrigger>
                        </TabsList>

<TabsContent value="terminal" className="h-full w-full p-0 m-0 flex-1 min-w-0 overflow-hidden" style={{ width: '100%', minWidth: '100%' }}>
<div className="h-full w-full bg-terminal-background text-terminal-foreground font-mono text-sm min-w-0 overflow-hidden" style={{ width: '100%' }}>
                            <div className="h-full w-full flex flex-col min-w-0" style={{ width: '100%' }}>
<div className="flex-1 w-full overflow-y-auto overflow-x-auto p-2 scrollbar-thin min-w-0" style={{ width: '100%', minWidth: '100%', overscrollBehavior: 'contain' }} onWheelCapture={(e) => e.stopPropagation()}>
                                {terminalOutput.map((line, index) => (
                                  <div key={index} className="leading-6 whitespace-pre-wrap break-words" style={{ width: '100%' }}>
                                    {line}
                                  </div>
                                ))}
                              </div>
                              <div className="w-full border-t border-terminal-border p-2 sticky bottom-0 bg-terminal-background min-w-0" style={{ width: '100%' }}>
                                <div className="w-full flex items-center min-w-0" style={{ width: '100%' }}>
                                  <span className="text-green-400">$ </span>
                                  <Input
                                    className="bg-transparent border-none outline-none text-terminal-foreground font-mono flex-1 ml-2 focus:ring-0 focus:ring-offset-0"
                                    style={{ width: '100%', minWidth: 0 }}
                                    placeholder="Enter command..."
                                    autoFocus
                                    onKeyPress={(e) => {
                                      if (e.key === 'Enter') {
                                        executeTerminalCommand(e.currentTarget.value);
                                        e.currentTarget.value = '';
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </TabsContent>

<TabsContent value="output" className="h-full w-full p-0 m-0 flex-1 min-w-0 overflow-hidden" style={{ width: '100%', minWidth: '100%' }}>
<div className="h-full w-full bg-card text-card-foreground font-mono text-sm overflow-y-auto overflow-x-auto p-2 scrollbar-thin min-w-0" style={{ width: '100%', overscrollBehavior: 'contain' }} onWheelCapture={(e) => e.stopPropagation()}>
                            {programOutput.map((line, index) => (
                              <div key={index} className="leading-6">
                                {line}
                              </div>
                            ))}
                            {programOutput.length === 0 && (
                              <div className="text-muted-foreground">
                                No output yet. Click "Run" to execute the current file.
                              </div>
                            )}
                          </div>
                        </TabsContent>

<TabsContent value="problems" className="h-full w-full p-0 m-0 flex-1 min-w-0 overflow-hidden" style={{ width: '100%', minWidth: '100%' }}>
<div className="h-full w-full overflow-y-auto overflow-x-auto scrollbar-thin min-w-0" style={{ width: '100%', overscrollBehavior: 'contain' }} onWheelCapture={(e) => e.stopPropagation()}>
                            {problems.map(problem => (
                              <div key={problem.id} className="flex items-start gap-3 p-3 border-b border-border hover:bg-muted/50 cursor-pointer">
                                <div className="mt-0.5">
                                  {problem.type === 'error' && <AlertTriangle size={16} className="text-red-500" />}
                                  {problem.type === 'warning' && <AlertTriangle size={16} className="text-yellow-500" />}
                                  {problem.type === 'info' && <Info size={16} className="text-blue-500" />}
                                </div>
                                <div className="flex-1">
                                  <div className="text-sm">{problem.message}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {problem.file}:{problem.line}:{problem.column}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>
                      </Tabs>

                    </div>
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* Command Palette Modal */}
      {commandPaletteOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center pt-20 z-50">
          <div className="bg-popover border border-border rounded-lg w-96 max-h-96 overflow-hidden shadow-xl">
            <div className="p-3 border-b border-border">
              <Input 
                placeholder="Type a command..." 
                className="w-full"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setCommandPaletteOpen(false);
                  }
                }}
              />
            </div>
            <div className="p-2 space-y-1 max-h-64 overflow-y-auto">
              <div className="px-3 py-2 text-sm hover:bg-accent rounded cursor-pointer" onClick={() => { executeCode(); setCommandPaletteOpen(false); }}>
                <div className="font-medium">Run File</div>
                <div className="text-xs text-muted-foreground">Execute the current file</div>
              </div>
              <div className="px-3 py-2 text-sm hover:bg-accent rounded cursor-pointer" onClick={() => { saveFile(); setCommandPaletteOpen(false); }}>
                <div className="font-medium">Save File</div>
                <div className="text-xs text-muted-foreground">Save the current file (Ctrl+S)</div>
              </div>
              <div className="px-3 py-2 text-sm hover:bg-accent rounded cursor-pointer" onClick={() => { setSidebarVisible(!sidebarVisible); setCommandPaletteOpen(false); }}>
                <div className="font-medium">Toggle Sidebar</div>
                <div className="text-xs text-muted-foreground">Show/hide the file explorer</div>
              </div>
              <div className="px-3 py-2 text-sm hover:bg-accent rounded cursor-pointer" onClick={() => { setPanelVisible(!panelVisible); setCommandPaletteOpen(false); }}>
                <div className="font-medium">Toggle Panel</div>
                <div className="text-xs text-muted-foreground">Show/hide the bottom panel</div>
              </div>
              <div className="px-3 py-2 text-sm hover:bg-accent rounded cursor-pointer" onClick={() => { setMinimap(!minimap); setCommandPaletteOpen(false); }}>
                <div className="font-medium">Toggle Minimap</div>
                <div className="text-xs text-muted-foreground">Show/hide the code minimap</div>
              </div>
              <div className="px-3 py-2 text-sm hover:bg-accent rounded cursor-pointer" onClick={() => { 
                const textarea = document.querySelector('textarea');
                if (textarea) {
                  textarea.setSelectionRange(0, 0);
                  textarea.scrollTop = 0;
                  textarea.focus();
                }
                setCommandPaletteOpen(false); 
              }}>
                <div className="font-medium">Go to Top</div>
                <div className="text-xs text-muted-foreground">Jump to the beginning of the file</div>
              </div>
            </div>
          </div>
          <div 
            className="fixed inset-0 -z-10" 
            onClick={() => setCommandPaletteOpen(false)}
          />
        </div>
      )}

      {/* New Item Modal */}
      {newItemModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-popover border border-border rounded-lg w-80 p-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-3">
              Create New {newItemModal.type === 'file' ? 'File' : 'Folder'}
            </h3>
            <Input 
              placeholder={`Enter ${newItemModal.type} name...`}
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newItemName.trim()) {
                  createNewItem(newItemName, newItemModal.type, newItemModal.parentPath);
                  setNewItemModal(null);
                  setNewItemName('');
                } else if (e.key === 'Escape') {
                  setNewItemModal(null);
                  setNewItemName('');
                }
              }}
            />
            <div className="flex gap-2 mt-4">
              <Button 
                onClick={() => {
                  if (newItemName.trim()) {
                    createNewItem(newItemName, newItemModal.type, newItemModal.parentPath);
                    setNewItemModal(null);
                    setNewItemName('');
                  }
                }}
                disabled={!newItemName.trim()}
              >
                Create
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setNewItemModal(null);
                  setNewItemName('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
          <div 
            className="fixed inset-0 -z-10" 
            onClick={() => {
              setNewItemModal(null);
              setNewItemName('');
            }}
          />
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="fixed bg-popover border border-border rounded-lg shadow-lg py-1 z-50 min-w-[120px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            className="w-full px-3 py-1 text-sm hover:bg-accent text-left flex items-center gap-2"
            onClick={() => {
              setRenamingItem(contextMenu.item.id);
              setContextMenu(null);
            }}
          >
            <Edit size={12} />
            Rename
          </button>
          <button
            className="w-full px-3 py-1 text-sm hover:bg-accent text-left flex items-center gap-2"
            onClick={() => {
              setNewItemModal({ type: 'file', parentPath: contextMenu.item.type === 'folder' ? contextMenu.item.path : '' });
              setContextMenu(null);
            }}
          >
            <Plus size={12} />
            New File
          </button>
          <button
            className="w-full px-3 py-1 text-sm hover:bg-accent text-left flex items-center gap-2"
            onClick={() => {
              setNewItemModal({ type: 'folder', parentPath: contextMenu.item.type === 'folder' ? contextMenu.item.path : '' });
              setContextMenu(null);
            }}
          >
            <Folder size={12} />
            New Folder
          </button>
          <hr className="my-1" />
          <button
            className="w-full px-3 py-1 text-sm hover:bg-destructive/20 text-left flex items-center gap-2 text-destructive"
            onClick={() => {
              setDeleteConfirmation({ item: contextMenu.item });
              setContextMenu(null);
            }}
          >
            <X size={12} />
            Delete
          </button>
        </div>
      )}

      {/* Click outside handler for context menu */}
      {contextMenu && (
        <div 
          className="fixed inset-0 -z-10" 
          onClick={() => setContextMenu(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-popover border border-border rounded-lg w-96 p-4 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-destructive/20 rounded-full">
                <AlertTriangle size={20} className="text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Delete {deleteConfirmation.item.type}</h3>
                <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
              </div>
            </div>
            
            <div className="mb-4">
              <p className="text-sm">
                Are you sure you want to delete{' '}
                <span className="font-medium text-foreground">
                  {deleteConfirmation.item.name}
                </span>
                {deleteConfirmation.item.type === 'folder' && deleteConfirmation.item.children?.length 
                  ? ` and all its contents (${deleteConfirmation.item.children.length} items)?`
                  : '?'
                }
              </p>
            </div>
            
            <div className="flex gap-2 justify-end">
              <Button 
                variant="outline"
                onClick={() => setDeleteConfirmation(null)}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive"
                onClick={() => deleteItem(deleteConfirmation.item.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                <X size={14} className="mr-1" />
                Delete {deleteConfirmation.item.type}
              </Button>
            </div>
          </div>
          <div 
            className="fixed inset-0 -z-10" 
            onClick={() => setDeleteConfirmation(null)}
          />
        </div>
      )}
      </div>
    </div>
  );
};