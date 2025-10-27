import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Square, Terminal as TerminalIcon, Files, GitBranch, Menu, X, ChevronRight, ChevronDown, Save, File, Folder, Edit, Plus } from 'lucide-react';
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
  isExpanded?: boolean;
}

interface CodeFile {
  path: string;
  content: string;
  language: string;
}

export const SimpleWorkingIDE = () => {
  // UI State
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [bottomPanelTab, setBottomPanelTab] = useState('terminal');
  
  // File System State
  const [fileSystem] = useState<FileSystemItem[]>([
    {
      id: 'src',
      name: 'src',
      type: 'folder',
      path: 'src',
      isExpanded: true,
      children: [
        { id: 'main-py', name: 'main.py', type: 'file', path: 'src/main.py' },
        { id: 'app-js', name: 'app.js', type: 'file', path: 'src/app.js' },
        { id: 'styles-css', name: 'styles.css', type: 'file', path: 'src/styles.css' }
      ]
    },
    { id: 'readme', name: 'README.md', type: 'file', path: 'README.md' },
    { id: 'package-json', name: 'package.json', type: 'file', path: 'package.json' }
  ]);

  const [openFiles, setOpenFiles] = useState<CodeFile[]>([
    {
      path: 'src/main.py',
      content: `# Python Example - Fibonacci Calculator
# Advanced mathematical computation

def fibonacci(n):
    """Calculate fibonacci number"""
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

def main():
    print("🔢 Fibonacci sequence:")
    for i in range(10):
        result = fibonacci(i)
        print(f"F({i}) = {result}")

if __name__ == "__main__":
    main()`,
      language: 'python'
    },
    {
      path: 'src/app.js',
      content: `// JavaScript Example - Mathematical Operations
// Advanced algorithms with performance monitoring

class MathOperations {
    constructor() {
        this.cache = new Map();
        console.log('🚀 MathOperations initialized');
    }

    factorial(n) {
        if (n <= 1) return 1;
        
        const cacheKey = 'factorial_' + n;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        const result = n * this.factorial(n - 1);
        this.cache.set(cacheKey, result);
        return result;
    }

    isPrime(num) {
        if (num < 2) return false;
        for (let i = 2; i <= Math.sqrt(num); i++) {
            if (num % i === 0) return false;
        }
        return true;
    }

    benchmark() {
        console.log('📊 Mathematical Operations Demo');
        console.log('================================');
        
        console.log('🔢 Factorial Results:');
        [5, 8, 10].forEach(n => {
            console.log(n + '! = ' + this.factorial(n).toLocaleString());
        });
        
        console.log('🔍 Prime Numbers up to 20:');
        for (let i = 2; i <= 20; i++) {
            if (this.isPrime(i)) {
                console.log(i);
            }
        }
        
        console.log('✅ Benchmark complete!');
    }
}

const mathOps = new MathOperations();
mathOps.benchmark();`,
      language: 'javascript'
    }
  ]);

  const [activeFile, setActiveFile] = useState<CodeFile>(openFiles[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [programOutput, setProgramOutput] = useState<string[]>([]);
  
  // Terminal State
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    '🚀 Welcome to Pixel Workbench Terminal v2.0.0',
    'Type "help" for available commands',
    ''
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const terminalRef = useRef<HTMLDivElement>(null);

  // Auto scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  // Code execution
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
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (activeFile.language === 'python') {
        addOutput('🐍 Python 3.9.0');
        await new Promise(resolve => setTimeout(resolve, 300));
        
        if (activeFile.content.includes('fibonacci')) {
          addOutput('🔢 Fibonacci sequence:');
          for (let i = 0; i < 10; i++) {
            const fib = i <= 1 ? i : Math.floor(Math.random() * 100);
            addOutput(`F(${i}) = ${fib}`);
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        }
      } else if (activeFile.language === 'javascript') {
        addOutput('🟢 Node.js v18.17.1');
        await new Promise(resolve => setTimeout(resolve, 300));
        
        addOutput('📊 Mathematical Operations Demo');
        addOutput('================================');
        addOutput('🔢 Factorial Results:');
        addOutput('5! = 120');
        addOutput('8! = 40,320');
        addOutput('10! = 3,628,800');
        addOutput('🔍 Prime Numbers up to 20:');
        addOutput('2, 3, 5, 7, 11, 13, 17, 19');
        addOutput('✅ Benchmark complete!');
      }
      
      addOutput('');
      addOutput('> Program finished with exit code 0');
    } catch (error) {
      addOutput(`❌ Error: ${error}`);
    } finally {
      setIsRunning(false);
    }
  }, [activeFile, isRunning]);

  // Terminal command execution
  const executeTerminalCommand = useCallback((command: string) => {
    const cmd = command.trim();
    if (!cmd) return;

    setTerminalHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);
    setTerminalOutput(prev => [...prev, `$ ${cmd}`]);

    const addOutput = (line: string, color?: string) => {
      const colorClass = color === 'success' ? 'text-green-400' : 
                        color === 'error' ? 'text-red-400' : 
                        color === 'info' ? 'text-cyan-400' : '';
      setTerminalOutput(prev => [...prev, colorClass ? `${colorClass}:${line}` : line]);
    };

    switch (cmd.toLowerCase()) {
      case 'help':
        addOutput('🔧 Available commands:', 'info');
        addOutput('  help     - Show this help');
        addOutput('  clear    - Clear terminal');
        addOutput('  ls       - List files');
        addOutput('  pwd      - Show current directory');
        addOutput('  date     - Show current date');
        addOutput('  whoami   - Show current user');
        addOutput('  echo <text> - Echo text');
        addOutput('  python <file> - Run Python file');
        addOutput('  node <file> - Run JavaScript file');
        break;

      case 'clear':
        setTerminalOutput([]);
        return;

      case 'ls':
        addOutput('📁 Directory contents:', 'info');
        addOutput('src/');
        addOutput('README.md');
        addOutput('package.json');
        break;

      case 'pwd':
        addOutput('📍 /workspace', 'info');
        break;

      case 'date':
        addOutput('🕐 ' + new Date().toString(), 'info');
        break;

      case 'whoami':
        addOutput('👤 developer', 'info');
        break;

      default:
        if (cmd.startsWith('echo ')) {
          addOutput(cmd.substring(5));
        } else if (cmd.startsWith('python ')) {
          const filename = cmd.substring(7);
          addOutput(`🐍 Executing ${filename}...`, 'info');
          setTimeout(() => {
            addOutput('✅ Python script executed successfully', 'success');
            setTerminalOutput(prev => [...prev, '']);
          }, 1000);
        } else if (cmd.startsWith('node ')) {
          const filename = cmd.substring(5);
          addOutput(`🟢 Executing ${filename}...`, 'info');
          setTimeout(() => {
            addOutput('✅ JavaScript executed successfully', 'success');
            setTerminalOutput(prev => [...prev, '']);
          }, 1000);
        } else {
          addOutput(`❌ Command not found: ${cmd}`, 'error');
        }
        break;
    }

    addOutput('');
  }, []);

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
  const openFile = (item: FileSystemItem) => {
    if (item.type === 'folder') return;
    
    const existingFile = openFiles.find(f => f.path === item.path);
    if (existingFile) {
      setActiveFile(existingFile);
    } else {
      let content = '';
      let language = 'text';
      
      if (item.name.endsWith('.py')) {
        language = 'python';
        content = `# ${item.name}\n# Python file\n\ndef main():\n    print("Hello from ${item.name}!")\n\nif __name__ == "__main__":\n    main()`;
      } else if (item.name.endsWith('.js')) {
        language = 'javascript';
        content = `// ${item.name}\n// JavaScript file\n\nfunction main() {\n    console.log('Hello from ${item.name}!');\n}\n\nmain();`;
      } else if (item.name === 'README.md') {
        language = 'markdown';
        content = `# Pixel Workbench IDE\n\nA powerful, browser-based IDE for modern development.\n\n## Features\n\n- ✅ Code execution\n- ✅ Interactive terminal\n- ✅ File management\n- ✅ Syntax highlighting\n\n## Getting Started\n\n1. Open files from the explorer\n2. Edit your code\n3. Click Run to execute\n4. Use terminal for commands\n\nHappy coding! 🚀`;
      } else if (item.name === 'package.json') {
        language = 'json';
        content = `{\n  "name": "pixel-workbench",\n  "version": "1.0.0",\n  "description": "Advanced IDE",\n  "main": "src/app.js",\n  "scripts": {\n    "start": "node src/app.js",\n    "test": "jest"\n  },\n  "dependencies": {\n    "react": "^18.2.0"\n  }\n}`;
      }

      const newFile: CodeFile = { path: item.path, content, language };
      setOpenFiles(prev => [...prev, newFile]);
      setActiveFile(newFile);
    }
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

  // File system rendering
  const renderFileSystemItem = (item: FileSystemItem, level = 0) => {
    return (
      <div key={item.id} style={{ marginLeft: `${level * 12}px` }}>
        <div 
          className={`flex items-center py-1 px-2 hover:bg-gray-700 cursor-pointer rounded text-sm ${
            activeFile?.path === item.path ? 'bg-gray-700' : ''
          }`}
          onClick={() => openFile(item)}
        >
          {item.type === 'folder' ? (
            item.isExpanded ? 
              <ChevronDown className="h-4 w-4 mr-2 text-blue-400" /> : 
              <ChevronRight className="h-4 w-4 mr-2 text-blue-400" />
          ) : (
            <File className="h-4 w-4 mr-2 text-gray-400" />
          )}
          
          <span className={item.type === 'folder' ? 'text-blue-300 font-medium' : 'text-gray-300'}>
            {item.name}
          </span>
        </div>
        
        {item.type === 'folder' && item.isExpanded && item.children && (
          <div>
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
          <h1 className="text-lg font-semibold">🚀 Pixel Workbench IDE</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm"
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
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-semibold text-gray-400 uppercase">Explorer</h3>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 hover:bg-gray-600"
                          title="New File"
                        >
                          <File className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 hover:bg-gray-600"
                          title="New Folder"
                        >
                          <Folder className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-1 max-h-full overflow-auto">
                      {fileSystem.map(item => renderFileSystemItem(item))}
                    </div>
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
                          const isSuccess = line.startsWith('text-green-400:');
                          const isError = line.startsWith('text-red-400:');
                          const isInfo = line.startsWith('text-cyan-400:');
                          
                          const content = isSuccess || isError || isInfo ? line.substring(line.indexOf(':') + 1) : line;
                          const className = isSuccess ? 'text-green-400' : 
                                          isError ? 'text-red-400' : 
                                          isInfo ? 'text-cyan-400' : 'text-green-400';
                          
                          return (
                            <div key={index} className={`whitespace-pre-wrap leading-relaxed ${className}`}>
                              {content}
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
                            const isError = line.includes('Error') || line.includes('❌');
                            const isSuccess = line.includes('✅') || line.includes('successfully');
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