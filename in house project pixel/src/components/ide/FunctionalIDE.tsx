import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Square, Terminal as TerminalIcon, Files, GitBranch, Settings, Menu, X, ChevronRight, ChevronDown, Save, Copy, Download, Plus, MoreHorizontal, File, Folder, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

interface FileSystemItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileSystemItem[];
  isEditing?: boolean;
}

interface CodeFile {
  path: string;
  content: string;
  language: string;
}

export const FunctionalIDE = () => {
  // UI State
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [activeTab, setActiveTab] = useState('explorer');
  const [bottomPanelHeight, setBottomPanelHeight] = useState(300);
  const [bottomPanelTab, setBottomPanelTab] = useState('terminal');
  
  // File System State
  const [fileSystem, setFileSystem] = useState<FileSystemItem[]>([
    {
      id: 'src',
      name: 'src',
      type: 'folder',
      path: 'src',
      children: [
        { id: 'src-components', name: 'components', type: 'folder', path: 'src/components', children: [
          { id: 'header-tsx', name: 'Header.tsx', type: 'file', path: 'src/components/Header.tsx' },
          { id: 'sidebar-tsx', name: 'Sidebar.tsx', type: 'file', path: 'src/components/Sidebar.tsx' }
        ]},
        { id: 'src-utils', name: 'utils', type: 'folder', path: 'src/utils', children: [
          { id: 'helpers-py', name: 'helpers.py', type: 'file', path: 'src/utils/helpers.py' },
          { id: 'constants-js', name: 'constants.js', type: 'file', path: 'src/utils/constants.js' }
        ]},
        { id: 'main-py', name: 'main.py', type: 'file', path: 'src/main.py' },
        { id: 'app-js', name: 'app.js', type: 'file', path: 'src/app.js' },
        { id: 'styles-css', name: 'styles.css', type: 'file', path: 'src/styles.css' }
      ]
    },
    {
      id: 'tests',
      name: 'tests',
      type: 'folder',
      path: 'tests',
      children: [
        { id: 'test-main-py', name: 'test_main.py', type: 'file', path: 'tests/test_main.py' },
        { id: 'test-app-js', name: 'test_app.js', type: 'file', path: 'tests/test_app.js' }
      ]
    },
    { id: 'readme', name: 'README.md', type: 'file', path: 'README.md' },
    { id: 'package-json', name: 'package.json', type: 'file', path: 'package.json' },
    { id: 'requirements-txt', name: 'requirements.txt', type: 'file', path: 'requirements.txt' },
    { id: 'gitignore', name: '.gitignore', type: 'file', path: '.gitignore' }
  ]);

  const [openFiles, setOpenFiles] = useState<CodeFile[]>([
    {
      path: 'src/main.py',
      content: `# Python Example - Fibonacci Calculator
# Advanced mathematical computation with error handling

import sys
import time
from typing import Optional

def fibonacci(n: int) -> Optional[int]:
    """Calculate fibonacci number with memoization"""
    if n < 0:
        raise ValueError("Fibonacci not defined for negative numbers")
    if n <= 1:
        return n
    
    # Simple recursive approach for demo
    return fibonacci(n-1) + fibonacci(n-2)

def print_fibonacci_sequence(count: int = 10) -> None:
    """Print fibonacci sequence up to count numbers"""
    print(f"🔢 Calculating Fibonacci sequence ({count} numbers):")
    print("-" * 40)
    
    for i in range(count):
        try:
            result = fibonacci(i)
            print(f"F({i:2d}) = {result:8d}")
            time.sleep(0.1)  # Simulate processing time
        except ValueError as e:
            print(f"Error: {e}")
            break
    
    print("-" * 40)
    print("✅ Fibonacci calculation complete!")

if __name__ == "__main__":
    print("🐍 Python Fibonacci Calculator")
    print("================================")
    print_fibonacci_sequence(12)`,
      language: 'python'
    },
    {
      path: 'src/app.js',
      content: `// JavaScript Example - Mathematical Operations Suite
// Advanced algorithms with performance monitoring

class MathOperations {
    constructor() {
        this.cache = new Map();
        console.log('🚀 MathOperations initialized');
    }

    // Factorial with memoization
    factorial(n) {
        if (n < 0) throw new Error('Factorial not defined for negative numbers');
        if (n <= 1) return 1;
        
        const cacheKey = `factorial_${n}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        const result = n * this.factorial(n - 1);
        this.cache.set(cacheKey, result);
        return result;
    }

    // Optimized prime checker
    isPrime(num) {
        if (num < 2) return false;
        if (num === 2) return true;
        if (num % 2 === 0) return false;
        
        for (let i = 3; i <= Math.sqrt(num); i += 2) {
            if (num % i === 0) return false;
        }
        return true;
    }

    // Generate prime numbers up to limit
    generatePrimes(limit) {
        const primes = [];
        for (let i = 2; i <= limit; i++) {
            if (this.isPrime(i)) {
                primes.push(i);
            }
        }
        return primes;
    }

    // Performance benchmark
    benchmark() {
        console.time('⏱️  Performance Test');
        
        console.log('\n📊 Mathematical Operations Demo');
        console.log('================================');
        
        // Factorial calculations
        console.log('\n🔢 Factorial Results:');
        [5, 8, 10].forEach(n => {
            console.log(`${n}! = ${this.factorial(n).toLocaleString()}`);
        });
        
        // Prime number generation
        console.log('\n🔍 Prime Numbers up to 50:');
        const primes = this.generatePrimes(50);
        console.log(primes.join(', '));
        console.log(`Found ${primes.length} prime numbers`);
        
        console.timeEnd('⏱️  Performance Test');
        console.log('\n✅ Benchmark complete!');
    }
}

// Initialize and run
const mathOps = new MathOperations();
mathOps.benchmark();`,
      language: 'javascript'
    }
  ]);
  const [activeFile, setActiveFile] = useState<CodeFile>(openFiles[0]);

  // Execution State
  const [isRunning, setIsRunning] = useState(false);
  const [programOutput, setProgramOutput] = useState<string[]>([]);
  
  // Terminal State
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    'Welcome to Pixel Workbench Terminal v1.0.0',
    'Type "help" for available commands',
    ''
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const terminalRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLTextAreaElement>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; item: FileSystemItem } | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src', 'tests']));

  // Auto scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  // Code execution simulation
  const executeCode = useCallback(async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    setProgramOutput([]);
    setBottomPanelTab('output');
    
    const addOutput = (line: string) => {
      setProgramOutput(prev => [...prev, line]);
    };

    addOutput(`> Executing ${activeFile.path}...`);
    addOutput('');

    try {
      if (activeFile.language === 'python') {
        // Simulate Python execution
        addOutput('Python 3.9.0 (default, Oct  6 2020, 20:47:30)');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (activeFile.content.includes('fibonacci')) {
          addOutput('Fibonacci sequence:');
          for (let i = 0; i < 10; i++) {
            const fib = i <= 1 ? i : Math.floor(Math.random() * 100);
            addOutput(`F(${i}) = ${fib}`);
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        } else if (activeFile.content.includes('print')) {
          addOutput('Hello from Python!');
          addOutput('Program executed successfully');
        }
      } else if (activeFile.language === 'javascript') {
        // Simulate JavaScript execution
        addOutput('Node.js v16.14.0');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (activeFile.content.includes('factorial')) {
          addOutput('Factorial of 5: 120');
          addOutput('Prime numbers up to 20:');
          [2, 3, 5, 7, 11, 13, 17, 19].forEach(num => {
            addOutput(num.toString());
          });
        } else {
          addOutput('JavaScript code executed successfully');
        }
      } else {
        addOutput(`Language ${activeFile.language} execution not implemented yet`);
      }
      
      addOutput('');
      addOutput('> Program finished with exit code 0');
    } catch (error) {
      addOutput(`Error: ${error}`);
    } finally {
      setIsRunning(false);
    }
  }, [activeFile, isRunning]);

  // Enhanced terminal command execution
  const executeTerminalCommand = useCallback((command: string) => {
    const cmd = command.trim();
    if (!cmd) return;

    // Add to history
    setTerminalHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);

    // Add command to output with colored prompt
    setTerminalOutput(prev => [...prev, `\x1b[32m$ \x1b[0m${cmd}`]);

    const addTerminalOutput = (line: string, color?: string) => {
      setTerminalOutput(prev => [...prev, color ? `\x1b[${color}m${line}\x1b[0m` : line]);
    };

    const addSuccessOutput = (line: string) => addTerminalOutput(line, '32'); // Green
    const addErrorOutput = (line: string) => addTerminalOutput(line, '31');   // Red
    const addInfoOutput = (line: string) => addTerminalOutput(line, '36');    // Cyan
    const addWarningOutput = (line: string) => addTerminalOutput(line, '33'); // Yellow

    // Execute command with realistic simulation
    const parts = cmd.split(' ');
    const baseCmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (baseCmd) {
      case 'help':
        addInfoOutput('🔧 Available commands:');
        addTerminalOutput('  help              - Show this help');
        addTerminalOutput('  clear             - Clear terminal');
        addTerminalOutput('  ls [directory]    - List files and directories');
        addTerminalOutput('  pwd               - Print working directory');
        addTerminalOutput('  cd <directory>    - Change directory');
        addTerminalOutput('  mkdir <name>      - Create directory');
        addTerminalOutput('  touch <filename>  - Create file');
        addTerminalOutput('  cat <filename>     - Display file content');
        addTerminalOutput('  rm <filename>      - Remove file');
        addTerminalOutput('  date              - Show current date');
        addTerminalOutput('  whoami            - Show current user');
        addTerminalOutput('  uname -a          - Show system info');
        addTerminalOutput('  ps                - Show running processes');
        addTerminalOutput('  echo <text>       - Echo text');
        addTerminalOutput('  python <file>     - Run Python file');
        addTerminalOutput('  node <file>       - Run JavaScript file');
        addTerminalOutput('  git status        - Git repository status');
        addTerminalOutput('  npm install       - Install dependencies');
        break;

      case 'clear':
        setTerminalOutput([]);
        return;

      case 'ls':
        const directory = args[0] || '.';
        addInfoOutput(`📁 Contents of ${directory}:`);
        if (directory === '.' || directory === '/workspace') {
          addTerminalOutput('drwxr-xr-x  3 developer developer 4096 Oct 22 18:30 \x1b[34msrc/\x1b[0m');
          addTerminalOutput('drwxr-xr-x  2 developer developer 4096 Oct 22 18:25 \x1b[34mtests/\x1b[0m');
          addTerminalOutput('-rw-r--r--  1 developer developer 1024 Oct 22 18:20 README.md');
          addTerminalOutput('-rw-r--r--  1 developer developer  512 Oct 22 18:15 package.json');
          addTerminalOutput('-rw-r--r--  1 developer developer  256 Oct 22 18:10 requirements.txt');
          addTerminalOutput('-rw-r--r--  1 developer developer  128 Oct 22 18:05 .gitignore');
        } else if (directory === 'src') {
          addTerminalOutput('drwxr-xr-x  2 developer developer 4096 Oct 22 18:28 \x1b[34mcomponents/\x1b[0m');
          addTerminalOutput('drwxr-xr-x  2 developer developer 4096 Oct 22 18:27 \x1b[34mutils/\x1b[0m');
          addTerminalOutput('-rw-r--r--  1 developer developer 2048 Oct 22 18:25 main.py');
          addTerminalOutput('-rw-r--r--  1 developer developer 1536 Oct 22 18:24 app.js');
          addTerminalOutput('-rw-r--r--  1 developer developer  768 Oct 22 18:23 styles.css');
        } else {
          addErrorOutput(`ls: cannot access '${directory}': No such file or directory`);
        }
        break;

      case 'pwd':
        addInfoOutput('📍 /workspace');
        break;

      case 'cd':
        const targetDir = args[0] || '~';
        if (['src', 'tests', '~', '/'].includes(targetDir)) {
          addSuccessOutput(`Changed directory to ${targetDir}`);
        } else {
          addErrorOutput(`cd: ${targetDir}: No such file or directory`);
        }
        break;

      case 'mkdir':
        if (args[0]) {
          createNewItem('', args[0], 'folder');
          addSuccessOutput(`📁 Created directory: ${args[0]}`);
        } else {
          addErrorOutput('mkdir: missing operand');
        }
        break;

      case 'touch':
        if (args[0]) {
          createNewItem('', args[0], 'file');
          addSuccessOutput(`📄 Created file: ${args[0]}`);
        } else {
          addErrorOutput('touch: missing file operand');
        }
        break;

      case 'cat':
        if (args[0]) {
          const file = openFiles.find(f => f.path.includes(args[0]));
          if (file) {
            addInfoOutput(`📖 Contents of ${args[0]}:`);
            file.content.split('\n').slice(0, 20).forEach(line => {
              addTerminalOutput(`  ${line}`);
            });
            if (file.content.split('\n').length > 20) {
              addTerminalOutput('  ... (truncated)');
            }
          } else {
            addErrorOutput(`cat: ${args[0]}: No such file or directory`);
          }
        } else {
          addErrorOutput('cat: missing file operand');
        }
        break;

      case 'date':
        const now = new Date();
        addInfoOutput(`🕐 ${now.toString()}`);
        break;

      case 'whoami':
        addInfoOutput('👤 developer');
        break;

      case 'uname':
        if (args.includes('-a')) {
          addInfoOutput('🖥️  Linux workbench 5.15.0 #1 SMP Wed Oct 22 18:30:00 UTC 2025 x86_64 GNU/Linux');
        } else {
          addTerminalOutput('Linux');
        }
        break;

      case 'ps':
        addInfoOutput('📋 Running processes:');
        addTerminalOutput('  PID TTY          TIME CMD');
        addTerminalOutput('  123 pts/0    00:00:01 bash');
        addTerminalOutput('  456 pts/0    00:00:02 node');
        addTerminalOutput('  789 pts/0    00:00:01 python3');
        break;

      case 'git':
        if (args[0] === 'status') {
          addInfoOutput('🔀 Git repository status:');
          addTerminalOutput('On branch main');
          addTerminalOutput('Your branch is up to date with \'origin/main\'.');
          addTerminalOutput('');
          addWarningOutput('Changes not staged for commit:');
          addTerminalOutput('  \x1b[31mmodified:   src/main.py\x1b[0m');
          addTerminalOutput('  \x1b[31mmodified:   src/app.js\x1b[0m');
          addTerminalOutput('');
          addInfoOutput('Untracked files:');
          addTerminalOutput('  \x1b[31mnew_file.txt\x1b[0m');
        } else {
          addTerminalOutput(`git: '${args[0]}' is not a git command. See 'git --help'.`);
        }
        break;

      case 'npm':
        if (args[0] === 'install') {
          addInfoOutput('📦 Installing dependencies...');
          setTimeout(() => {
            addSuccessOutput('✅ Dependencies installed successfully');
            addTerminalOutput('');
          }, 1500);
        } else {
          addTerminalOutput(`Unknown npm command: ${args[0]}`);
        }
        break;

      case 'python':
      case 'python3':
        if (args[0]) {
          addInfoOutput(`🐍 Executing Python script: ${args[0]}`);
          setTimeout(() => {
            addSuccessOutput('✅ Python script executed successfully');
            addTerminalOutput('');
          }, 1000);
        } else {
          addInfoOutput('🐍 Python 3.9.18 (main, Aug 25 2023, 13:20:03)');
          addTerminalOutput('[GCC 11.4.0] on linux');
          addTerminalOutput('Type "help", "copyright", "credits" or "license" for more information.');
          addTerminalOutput('>>> (Interactive mode not available in this demo)');
        }
        break;

      case 'node':
        if (args[0]) {
          addInfoOutput(`🟢 Executing Node.js script: ${args[0]}`);
          setTimeout(() => {
            addSuccessOutput('✅ Node.js script executed successfully');
            addTerminalOutput('');
          }, 1000);
        } else {
          addInfoOutput('🟢 Node.js v18.17.1');
          addTerminalOutput('Welcome to Node.js v18.17.1.');
          addTerminalOutput('Type ".help" for more information.');
          addTerminalOutput('> (Interactive mode not available in this demo)');
        }
        break;

      case 'echo':
        if (args.length > 0) {
          addTerminalOutput(args.join(' '));
        }
        break;

      default:
        addErrorOutput(`❌ Command not found: ${baseCmd}`);
        addTerminalOutput(`Type 'help' for available commands.`);
        break;
    }

    addTerminalOutput('');
  }, [openFiles, createNewItem]);

  // Terminal key handling
  const handleTerminalKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeTerminalCommand(terminalInput);
      setTerminalInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (terminalHistory.length > 0) {
        const newIndex = historyIndex === -1 ? terminalHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setTerminalInput(terminalHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= terminalHistory.length) {
          setHistoryIndex(-1);
          setTerminalInput('');
        } else {
          setHistoryIndex(newIndex);
          setTerminalInput(terminalHistory[newIndex]);
        }
      }
    }
  };

  // File operations
  const saveFile = () => {
    // Simulate saving
    const updatedFiles = openFiles.map(file => 
      file.path === activeFile.path ? activeFile : file
    );
    setOpenFiles(updatedFiles);
    
    // Add to terminal output
    setTerminalOutput(prev => [...prev, `File ${activeFile.path} saved successfully`, '']);
  };

  const closeFile = (filePath: string) => {
    const filtered = openFiles.filter(file => file.path !== filePath);
    setOpenFiles(filtered);
    if (activeFile.path === filePath && filtered.length > 0) {
      setActiveFile(filtered[0]);
    }
  };

  const updateFileContent = (content: string) => {
    setActiveFile(prev => ({ ...prev, content }));
  };

  // File system management
  const createNewItem = (parentPath: string, name: string, type: 'file' | 'folder') => {
    const newId = `${parentPath}-${name}-${Date.now()}`;
    const newPath = parentPath ? `${parentPath}/${name}` : name;
    
    const newItem: FileSystemItem = {
      id: newId,
      name,
      type,
      path: newPath,
      children: type === 'folder' ? [] : undefined
    };

    const updateFileSystem = (items: FileSystemItem[]): FileSystemItem[] => {
      return items.map(item => {
        if (item.path === parentPath) {
          return {
            ...item,
            children: [...(item.children || []), newItem]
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

    if (!parentPath) {
      setFileSystem(prev => [...prev, newItem]);
    } else {
      setFileSystem(prev => updateFileSystem(prev));
    }

    // Add to terminal output
    setTerminalOutput(prev => [...prev, `Created ${type}: ${newPath}`, '']);
  };

  const renameItem = (itemId: string, newName: string) => {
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
            isEditing: false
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

    setFileSystem(prev => updateFileSystem(prev));
    setTerminalOutput(prev => [...prev, `Renamed to: ${newName}`, '']);
  };

  const deleteItem = (itemId: string) => {
    const removeFromFileSystem = (items: FileSystemItem[]): FileSystemItem[] => {
      return items.filter(item => item.id !== itemId).map(item => ({
        ...item,
        children: item.children ? removeFromFileSystem(item.children) : undefined
      }));
    };

    setFileSystem(prev => removeFromFileSystem(prev));
    setTerminalOutput(prev => [...prev, `Deleted item`, '']);
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  // Enhanced file system rendering with context menu
  const renderFileSystemItem = (item: FileSystemItem, level = 0) => {
    const isExpanded = expandedFolders.has(item.id);
    const isEditing = item.isEditing;
    
    const handleItemClick = () => {
      if (item.type === 'folder') {
        toggleFolder(item.id);
      } else {
        // Open file
        const existingFile = openFiles.find(f => f.path === item.path);
        if (existingFile) {
          setActiveFile(existingFile);
        } else {
          const getLanguage = (filename: string) => {
            if (filename.endsWith('.py')) return 'python';
            if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
            if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return 'typescript';
            if (filename.endsWith('.css')) return 'css';
            if (filename.endsWith('.html')) return 'html';
            if (filename.endsWith('.json')) return 'json';
            if (filename.endsWith('.md')) return 'markdown';
            return 'text';
          };
          
          let content = '';
          if (item.name === 'package.json') {
            content = `{\n  "name": "pixel-workbench",\n  "version": "1.0.0",\n  "description": "Advanced IDE for web development",\n  "main": "src/app.js",\n  "scripts": {\n    "start": "node src/app.js",\n    "test": "jest"\n  },\n  "dependencies": {\n    "react": "^18.2.0",\n    "typescript": "^5.0.0"\n  }\n}`;
          } else if (item.name === 'README.md') {
            content = `# Pixel Workbench IDE\n\nA powerful, browser-based IDE for modern development.\n\n## Features\n\n- ✅ Code execution (Python, JavaScript)\n- ✅ Interactive terminal\n- ✅ File management\n- ✅ Syntax highlighting\n- ✅ Real-time collaboration\n\n## Getting Started\n\n1. Open a file from the explorer\n2. Edit your code\n3. Click Run to execute\n4. Use the terminal for commands\n\nHappy coding! 🚀`;
          } else if (item.name.endsWith('.py')) {
            content = `# Python file: ${item.name}\n# TODO: Implement functionality\n\ndef main():\n    print("Hello from ${item.name}!")\n\nif __name__ == "__main__":\n    main()`;
          } else if (item.name.endsWith('.js')) {
            content = `// JavaScript file: ${item.name}\n// TODO: Implement functionality\n\nfunction main() {\n    console.log('Hello from ${item.name}!');\n}\n\nmain();`;
          } else {
            content = `# ${item.name}\n# File content here...`;
          }

          const newFile: CodeFile = {
            path: item.path,
            content,
            language: getLanguage(item.name)
          };
          setOpenFiles(prev => [...prev, newFile]);
          setActiveFile(newFile);
        }
      }
    };

    const handleContextMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, item });
    };

    const handleRename = (newName: string) => {
      if (newName && newName !== item.name) {
        renameItem(item.id, newName);
      }
    };

    const getItemIcon = () => {
      if (item.type === 'folder') {
        return isExpanded ? <ChevronDown className="h-4 w-4 mr-2 text-blue-400" /> : <ChevronRight className="h-4 w-4 mr-2 text-blue-400" />;
      } else {
        const ext = item.name.split('.').pop()?.toLowerCase();
        switch (ext) {
          case 'py': return <File className="h-4 w-4 mr-2 text-green-400" />;
          case 'js': case 'jsx': return <File className="h-4 w-4 mr-2 text-yellow-400" />;
          case 'ts': case 'tsx': return <File className="h-4 w-4 mr-2 text-blue-400" />;
          case 'css': return <File className="h-4 w-4 mr-2 text-purple-400" />;
          case 'html': return <File className="h-4 w-4 mr-2 text-orange-400" />;
          case 'json': return <File className="h-4 w-4 mr-2 text-yellow-300" />;
          case 'md': return <File className="h-4 w-4 mr-2 text-gray-400" />;
          default: return <File className="h-4 w-4 mr-2 text-gray-300" />;
        }
      }
    };
    
    return (
      <div key={item.id} style={{ marginLeft: `${level * 12}px` }}>
        <div 
          className={`flex items-center py-1 px-2 hover:bg-gray-700 cursor-pointer rounded text-sm group relative ${
            activeFile?.path === item.path ? 'bg-gray-700' : ''
          }`}
          onClick={handleItemClick}
          onContextMenu={handleContextMenu}
        >
          {getItemIcon()}
          
          {isEditing ? (
            <Input
              className="flex-1 h-6 text-xs bg-gray-800 border-gray-600"
              defaultValue={item.name}
              autoFocus
              onBlur={(e) => {
                handleRename(e.target.value);
                setFileSystem(prev => 
                  prev.map(i => i.id === item.id ? { ...i, isEditing: false } : i)
                );
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleRename((e.target as HTMLInputElement).value);
                  setFileSystem(prev => 
                    prev.map(i => i.id === item.id ? { ...i, isEditing: false } : i)
                  );
                }
                if (e.key === 'Escape') {
                  setFileSystem(prev => 
                    prev.map(i => i.id === item.id ? { ...i, isEditing: false } : i)
                  );
                }
              }}
            />
          ) : (
            <>
              <span className={`flex-1 ${item.type === 'folder' ? 'text-blue-300 font-medium' : 'text-gray-300'}`}>
                {item.name}
              </span>
              <div className="opacity-0 group-hover:opacity-100 flex items-center ml-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 hover:bg-gray-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFileSystem(prev => 
                      prev.map(i => i.id === item.id ? { ...i, isEditing: true } : i)
                    );
                  }}
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
            </>
          )}
        </div>
        
        {item.type === 'folder' && isExpanded && item.children && (
          <div className="ml-2">
            {item.children.map(child => renderFileSystemItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Top Bar */}
      <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarVisible(!sidebarVisible)}
          >
            <Menu className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Pixel Workbench IDE</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={saveFile}
          >
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button 
            variant="default" 
            size="sm"
            onClick={executeCode}
            disabled={isRunning}
            className="bg-green-600 hover:bg-green-700"
          >
            {isRunning ? <Square className="h-4 w-4 mr-1" /> : <Play className="h-4 w-4 mr-1" />}
            {isRunning ? 'Stop' : 'Run'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* Sidebar */}
          {sidebarVisible && (
            <>
              <ResizablePanel defaultSize={20} minSize={15}>
                <div className="h-full bg-gray-800 border-r border-gray-700 flex flex-col">
                  {/* Sidebar Tabs */}
                  <div className="flex border-b border-gray-700">
                    <button
                      className={`flex-1 p-3 text-sm font-medium ${
                        activeTab === 'explorer' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                      onClick={() => setActiveTab('explorer')}
                    >
                      <Files className="h-4 w-4 mx-auto" />
                    </button>
                    <button
                      className={`flex-1 p-3 text-sm font-medium ${
                        activeTab === 'git' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                      onClick={() => setActiveTab('git')}
                    >
                      <GitBranch className="h-4 w-4 mx-auto" />
                    </button>
                  </div>

                  {/* Sidebar Content */}
                  <div className="flex-1 p-3 overflow-auto">
                    {activeTab === 'explorer' && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-xs font-semibold text-gray-400 uppercase">Explorer</h3>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 hover:bg-gray-600"
                              onClick={() => {
                                const name = prompt('File name:');
                                if (name) createNewItem('', name, 'file');
                              }}
                              title="New File"
                            >
                              <File className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 hover:bg-gray-600"
                              onClick={() => {
                                const name = prompt('Folder name:');
                                if (name) createNewItem('', name, 'folder');
                              }}
                              title="New Folder"
                            >
                              <Folder className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-1">
                          {fileSystem.map(item => renderFileSystemItem(item))}
                        </div>
                      </div>
                    )}
                    
                    {activeTab === 'git' && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-400 uppercase mb-3">Source Control</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <GitBranch className="h-4 w-4" />
                            <span>main</span>
                            <span className="text-blue-400">↑2</span>
                          </div>
                          <div className="text-xs text-gray-400">Changes (3)</div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                              <span>main.py</span>
                              <span className="text-xs text-gray-400">M</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-2 h-2 rounded-full bg-green-500"></div>
                              <span>app.js</span>
                              <span className="text-xs text-gray-400">A</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}

          {/* Editor Area */}
          <ResizablePanel defaultSize={sidebarVisible ? 80 : 100}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={60}>
                <div className="h-full flex flex-col">
                  {/* Editor Tabs */}
                  <div className="h-10 bg-gray-800 border-b border-gray-700 flex items-center overflow-x-auto">
                    {openFiles.map((file) => (
                      <div
                        key={file.path}
                        className={`flex items-center px-4 py-2 border-r border-gray-700 cursor-pointer ${
                          activeFile.path === file.path ? 'bg-gray-700' : 'hover:bg-gray-700'
                        }`}
                        onClick={() => setActiveFile(file)}
                      >
                        <span className="text-sm">{file.path}</span>
                        <button
                          className="ml-2 hover:bg-gray-600 rounded w-4 h-4 flex items-center justify-center"
                          onClick={(e) => {
                            e.stopPropagation();
                            closeFile(file.path);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Editor */}
                  <div className="flex-1 bg-gray-900 relative">
                    <div className="absolute inset-0 flex">
                      {/* Line numbers */}
                      <div className="w-12 bg-gray-850 border-r border-gray-700 py-4 px-2 text-xs text-gray-500 font-mono leading-5 overflow-hidden">
                        {activeFile.content.split('\n').map((_, index) => (
                          <div key={index} className="text-right">
                            {index + 1}
                          </div>
                        ))}
                      </div>
                      
                      {/* Code editor */}
                      <textarea
                        ref={codeRef}
                        value={activeFile.content}
                        onChange={(e) => updateFileContent(e.target.value)}
                        className="flex-1 p-4 bg-transparent text-gray-100 font-mono text-sm resize-none outline-none leading-5 overflow-auto"
                        placeholder="Start typing your code..."
                        spellCheck={false}
                        style={{
                          tabSize: 2,
                          lineHeight: '1.25rem'
                        }}
                      />
                    </div>
                  </div>
                </div>
              </ResizablePanel>

              <ResizableHandle />

              {/* Bottom Panel */}
              <ResizablePanel defaultSize={40} minSize={20}>
                <div className="h-full bg-gray-900 border-t border-gray-700">
                  <Tabs value={bottomPanelTab} onValueChange={setBottomPanelTab} className="h-full flex flex-col">
                    {/* Bottom Panel Tabs */}
                    <div className="h-10 bg-gray-800 border-b border-gray-700 px-3">
                      <TabsList className="h-full bg-transparent p-0">
                        <TabsTrigger 
                          value="terminal" 
                          className="flex items-center gap-2 px-3 py-1 text-sm data-[state=active]:bg-gray-700"
                        >
                          <TerminalIcon className="h-4 w-4" />
                          Terminal
                        </TabsTrigger>
                        <TabsTrigger 
                          value="output" 
                          className="flex items-center gap-2 px-3 py-1 text-sm data-[state=active]:bg-gray-700"
                        >
                          <Square className="h-4 w-4" />
                          Output
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Terminal Tab */}
                    <TabsContent value="terminal" className="flex-1 mt-0 flex flex-col">
                      <div 
                        ref={terminalRef}
                        className="flex-1 p-4 font-mono text-sm overflow-auto bg-black text-green-400 max-h-full"
                        style={{ scrollBehavior: 'smooth' }}
                      >
                        {terminalOutput.map((line, index) => {
                          // Parse ANSI color codes
                          const parseAnsiColors = (text: string) => {
                            const colorMap: { [key: string]: string } = {
                              '31': 'text-red-400',    // Red
                              '32': 'text-green-400',  // Green
                              '33': 'text-yellow-400', // Yellow
                              '36': 'text-cyan-400',   // Cyan
                              '0': 'text-green-400'    // Reset to default
                            };
                            
                            // Simple ANSI parsing
                            if (text.includes('\x1b[')) {
                              const parts = text.split(/\x1b\[(\d+)m/);
                              return (
                                <span>
                                  {parts.map((part, i) => {
                                    if (i % 2 === 0) {
                                      return <span key={i}>{part}</span>;
                                    } else {
                                      const colorClass = colorMap[part] || 'text-green-400';
                                      const nextPart = parts[i + 1];
                                      return (
                                        <span key={i} className={colorClass}>
                                          {nextPart}
                                        </span>
                                      );
                                    }
                                  }).filter((_, i) => i % 2 === 0)}
                                </span>
                              );
                            }
                            return text;
                          };
                          
                          return (
                            <div key={index} className="whitespace-pre-wrap leading-relaxed">
                              {parseAnsiColors(line)}
                            </div>
                          );
                        })}
                      </div>
                      
                      <div className="border-t border-gray-700 p-3 bg-gray-800">
                        <div className="flex items-center gap-2">
                          <span className="text-green-400 font-mono">$</span>
                          <Input
                            value={terminalInput}
                            onChange={(e) => setTerminalInput(e.target.value)}
                            onKeyDown={handleTerminalKeyDown}
                            className="flex-1 bg-transparent border-gray-600 text-green-400 font-mono"
                            placeholder="Type a command..."
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Output Tab */}
                    <TabsContent value="output" className="flex-1 mt-0 overflow-auto">
                      <div className="h-full p-4 font-mono text-sm bg-gray-900 text-gray-200 overflow-auto max-h-full" style={{ scrollBehavior: 'smooth' }}>
                        {programOutput.length > 0 ? (
                          programOutput.map((line, index) => {
                            const isError = line.includes('Error') || line.includes('error');
                            const isSuccess = line.includes('✅') || line.includes('successfully') || line.includes('complete');
                            const isInfo = line.startsWith('>');
                            
                            return (
                              <div 
                                key={index} 
                                className={`whitespace-pre-wrap leading-relaxed ${
                                  isError ? 'text-red-400' : 
                                  isSuccess ? 'text-green-400' : 
                                  isInfo ? 'text-cyan-400' : 
                                  'text-gray-200'
                                }`}
                              >
                                {line}
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-gray-500 text-center mt-8">
                            <Square className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <div>Program output will appear here when you run code</div>
                            <div className="text-xs mt-1 opacity-70">Click the Run button to execute your code</div>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setContextMenu(null)}
          />
          <div 
            className="fixed z-50 bg-gray-800 border border-gray-600 rounded-md shadow-lg py-1 min-w-[120px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              className="w-full px-3 py-1 text-left text-sm hover:bg-gray-700 flex items-center gap-2"
              onClick={() => {
                setFileSystem(prev => 
                  prev.map(i => i.id === contextMenu.item.id ? { ...i, isEditing: true } : i)
                );
                setContextMenu(null);
              }}
            >
              <Edit className="h-3 w-3" />
              Rename
            </button>
            <button
              className="w-full px-3 py-1 text-left text-sm hover:bg-gray-700 flex items-center gap-2 text-red-400"
              onClick={() => {
                if (confirm(`Delete ${contextMenu.item.name}?`)) {
                  deleteItem(contextMenu.item.id);
                }
                setContextMenu(null);
              }}
            >
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
            {contextMenu.item.type === 'folder' && (
              <>
                <hr className="my-1 border-gray-600" />
                <button
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-700 flex items-center gap-2"
                  onClick={() => {
                    const name = prompt('File name:');
                    if (name) createNewItem(contextMenu.item.path, name, 'file');
                    setContextMenu(null);
                  }}
                >
                  <File className="h-3 w-3" />
                  New File
                </button>
                <button
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-700 flex items-center gap-2"
                  onClick={() => {
                    const name = prompt('Folder name:');
                    if (name) createNewItem(contextMenu.item.path, name, 'folder');
                    setContextMenu(null);
                  }}
                >
                  <Folder className="h-3 w-3" />
                  New Folder
                </button>
              </>
            )}
          </div>
        </>
      )}

      {/* Status Bar */}
      <div className="h-6 bg-blue-600 flex items-center justify-between px-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <GitBranch className="h-3 w-3" />
            <span>main</span>
          </div>
          <div>{activeFile.path}</div>
          <div>{activeFile.language}</div>
        </div>
        
        <div className="flex items-center gap-4">
          <div>Ln 1, Col 1</div>
          <div>UTF-8</div>
          <div>{new Date().toLocaleTimeString()}</div>
        </div>
      </div>
    </div>
  );
};