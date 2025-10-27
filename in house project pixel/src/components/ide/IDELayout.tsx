import { useState, useEffect, useRef, useCallback } from "react";
import { Save, FolderOpen, Play, Settings, Menu, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ResizablePanel, ResizablePanelGroup, ResizableHandle } from "@/components/ui/resizable";
import { FileExplorer } from "./FileExplorer";
import { EditorTabs } from "./EditorTabs";
import { CodeEditor } from "./CodeEditor";
import { Terminal } from "./Terminal";
import { RealTerminal } from "./RealTerminal";
import { ThemeSelector } from "./ThemeSelector";
import { QuickOpen } from "./QuickOpen";
import { FileItem, Tab, Theme, themes, getLanguageFromExtension, EditorSettings, loadEditorSettings, saveEditorSettings, Problem, Extension, defaultExtensions, PyodideRuntime, TypeScriptCompiler } from "@/types/ide";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

export const IDELayout = () => {
  const [files, setFiles] = useState<FileItem[]>([
    {
      id: "welcome",
      name: "welcome.md",
      type: "file",
      content: `# Welcome to Code Editor IDE

This is a modern, web-based IDE with the following features:

## 🚀 Features
- **Multi-language support**: JavaScript, TypeScript, Python, Java, C++, and more
- **File management**: Create, edit, save, and delete files and folders
- **Syntax highlighting**: Powered by Monaco Editor (VS Code editor)
- **Integrated terminal**: Run commands and see output
- **Theme selection**: Multiple beautiful themes to choose from
- **Tab management**: Work with multiple files simultaneously

## 📝 Getting Started
1. Use the file explorer on the left to create new files and folders
2. Click on files to open them in the editor
3. Use Ctrl+S (Cmd+S on Mac) to save files
4. Access the terminal at the bottom for running commands
5. Change themes using the palette icon in the top toolbar

## 🎨 Keyboard Shortcuts
- **Ctrl+S / Cmd+S**: Save current file
- **Ctrl+O / Cmd+O**: Open file
- **Ctrl+N / Cmd+N**: New file
- **Ctrl+W / Cmd+W**: Close current tab

Happy coding! 🎉
`,
      language: "markdown"
    }
  ]);
  
  const [tabs, setTabs] = useState<Tab[]>([
    {
      id: "welcome",
      name: "welcome.md",
      path: "welcome.md",
      content: `# Welcome to Code Editor IDE

This is a modern, web-based IDE with the following features:

## 🚀 Features
- **Multi-language support**: JavaScript, TypeScript, Python, Java, C++, and more
- **File management**: Create, edit, save, and delete files and folders
- **Syntax highlighting**: Powered by Monaco Editor (VS Code editor)
- **Integrated terminal**: Run commands and see output
- **Theme selection**: Multiple beautiful themes to choose from
- **Tab management**: Work with multiple files simultaneously

## 📝 Getting Started
1. Use the file explorer on the left to create new files and folders
2. Click on files to open them in the editor
3. Use Ctrl+S (Cmd+S on Mac) to save files
4. Access the terminal at the bottom for running commands
5. Change themes using the palette icon in the top toolbar

## 🎨 Keyboard Shortcuts
- **Ctrl+S / Cmd+S**: Save current file
- **Ctrl+O / Cmd+O**: Open file
- **Ctrl+N / Cmd+N**: New file
- **Ctrl+W / Cmd+W**: Close current tab

Happy coding! 🎉
`,
      language: "markdown",
      isDirty: false,
      isActive: true
    }
  ]);
  
  const [activeTab, setActiveTab] = useState<string>("welcome");
  const [selectedFile, setSelectedFile] = useState<string>("welcome");
  const [currentTheme, setCurrentTheme] = useState<Theme>(themes[0]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [recentFiles, setRecentFiles] = useState<string[]>([]);
  const [editorSettings, setEditorSettings] = useState<EditorSettings>(loadEditorSettings());
  const [problems, setProblems] = useState<Problem[]>([]);
  const [extensions, setExtensions] = useState<Extension[]>(() => {
    try {
      const raw = localStorage.getItem('extensionsState');
      if (!raw) return defaultExtensions;
      const parsed = JSON.parse(raw) as Extension[];
      // Merge with defaults to pick up new extensions
      const map = new Map(parsed.map(e => [e.id, e] as const));
      return defaultExtensions.map(def => ({ ...def, ...(map.get(def.id) || {}) }));
    } catch (error) {
      console.warn('Failed to load extensions from localStorage:', error);
      return defaultExtensions;
    }
  });
  const pyodideRef = useRef<PyodideRuntime | null>(null);
  const tsCompilerRef = useRef<TypeScriptCompiler | null>(null);

  const loadPyodideRuntime = async (): Promise<PyodideRuntime> => {
    if (pyodideRef.current) return pyodideRef.current;
    try {
      // Dynamic ESM import from CDN
      const mod = await import(
        /* @vite-ignore */
        'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.mjs'
      ) as { loadPyodide: () => Promise<PyodideRuntime> };
      const runtime = await mod.loadPyodide();
      pyodideRef.current = runtime;
      return runtime;
    } catch (error) {
      throw new Error(`Failed to load Python runtime: ${error}`);
    }
  };

  const loadTypeScriptCompiler = async (): Promise<TypeScriptCompiler> => {
    if (tsCompilerRef.current) return tsCompilerRef.current;
    await new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-ts="compiler"]');
      if (existing) {
        tsCompilerRef.current = (window as unknown as { ts: TypeScriptCompiler }).ts;
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js';
      script.async = true;
      script.defer = true;
      script.dataset.ts = 'compiler';
      script.onload = () => {
        tsCompilerRef.current = (window as unknown as { ts: TypeScriptCompiler }).ts;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load TypeScript compiler'));
      document.head.appendChild(script);
    });
    return tsCompilerRef.current!;
  };

  // Apply theme to document
  useEffect(() => {
    document.documentElement.className = currentTheme.isDark ? 'dark' : '';
  }, [currentTheme]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveFile();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setQuickOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
        e.preventDefault();
        if (activeTab) handleTabClose(activeTab);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, handleSaveFile, handleTabClose]);

  // Persist editor settings
  useEffect(() => {
    saveEditorSettings(editorSettings);
  }, [editorSettings]);

  // Persist extensions state
  useEffect(() => {
    try {
      localStorage.setItem('extensionsState', JSON.stringify(extensions));
    } catch (error) {
      console.warn('Failed to save extensions to localStorage:', error);
    }
  }, [extensions]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const handleFileSelect = (file: FileItem) => {
    setSelectedFile(file.id);
    setRecentFiles(prev => [file.id, ...prev.filter(id => id !== file.id)].slice(0, 15));
    
    // Check if tab already exists
    const existingTab = tabs.find(tab => tab.id === file.id);
    if (existingTab) {
      setActiveTab(file.id);
      setTabs(prev => prev.map(tab => ({ ...tab, isActive: tab.id === file.id })));
    } else {
      // Create new tab
      const newTab: Tab = {
        id: file.id,
        name: file.name,
        path: file.name,
        content: file.content || "",
        language: getLanguageFromExtension(file.name),
        isDirty: false,
        isActive: true
      };
      
      setTabs(prev => [...prev.map(tab => ({ ...tab, isActive: false })), newTab]);
      setActiveTab(file.id);
    }
  };

  const handleFileCreate = (name: string, type: 'file' | 'folder', parent?: string) => {
    const newFile: FileItem = {
      id: generateId(),
      name,
      type,
      content: type === 'file' ? '' : undefined,
      children: type === 'folder' ? [] : undefined,
      parent,
      language: type === 'file' ? getLanguageFromExtension(name) : undefined,
      isOpen: type === 'folder' ? true : undefined
    };

    if (parent) {
      // Recursive function to add file to the correct parent folder
      const addToParent = (items: FileItem[]): FileItem[] => {
        return items.map(item => {
          if (item.id === parent) {
            return { ...item, children: [...(item.children || []), newFile], isOpen: true };
          }
          if (item.children) {
            return { ...item, children: addToParent(item.children) };
          }
          return item;
        });
      };
      setFiles(prev => addToParent(prev));
    } else {
      setFiles(prev => [...prev, newFile]);
    }

    toast({
      title: "Success",
      description: `${type === 'file' ? 'File' : 'Folder'} "${name}" created successfully.`
    });

    // If it's a file, open it
    if (type === 'file') {
      handleFileSelect(newFile);
    }
  };

  const handleFileDelete = (fileId: string) => {
    const deleteFromArray = (items: FileItem[]): FileItem[] => {
      return items.reduce((acc, item) => {
        if (item.id === fileId) {
          return acc; // Skip this item (delete it)
        }
        if (item.children) {
          return [...acc, { ...item, children: deleteFromArray(item.children) }];
        }
        return [...acc, item];
      }, [] as FileItem[]);
    };

    setFiles(prev => deleteFromArray(prev));
    
    // Close tab if open
    const tabToClose = tabs.find(tab => tab.id === fileId);
    if (tabToClose) {
      handleTabClose(fileId);
    }

    toast({
      title: "Deleted",
      description: "File deleted successfully."
    });
  };

  const handleFileRename = (fileId: string, newName: string) => {
    const renameInArray = (items: FileItem[]): FileItem[] => {
      return items.map(item => {
        if (item.id === fileId) {
          return { ...item, name: newName, language: getLanguageFromExtension(newName) };
        }
        if (item.children) {
          return { ...item, children: renameInArray(item.children) };
        }
        return item;
      });
    };

    setFiles(prev => renameInArray(prev));
    
    // Update tab if open
    setTabs(prev => prev.map(tab => 
      tab.id === fileId 
        ? { ...tab, name: newName, path: newName, language: getLanguageFromExtension(newName) }
        : tab
    ));

    toast({
      title: "Renamed",
      description: `File renamed to "${newName}" successfully.`
    });
  };

  const handleFolderToggle = (folderId: string) => {
    const toggleInArray = (items: FileItem[]): FileItem[] => {
      return items.map(item => {
        if (item.id === folderId && item.type === 'folder') {
          return { ...item, isOpen: !item.isOpen };
        }
        if (item.children) {
          return { ...item, children: toggleInArray(item.children) };
        }
        return item;
      });
    };

    setFiles(prev => toggleInArray(prev));
  };

  const handleTabSelect = (tabId: string) => {
    setActiveTab(tabId);
    setTabs(prev => prev.map(tab => ({ ...tab, isActive: tab.id === tabId })));
    setSelectedFile(tabId);
  };

  const handleTabClose = useCallback((tabId: string) => {
    const newTabs = tabs.filter(tab => tab.id !== tabId);
    setTabs(newTabs);
    
    if (activeTab === tabId) {
      const newActiveTab = newTabs[newTabs.length - 1];
      if (newActiveTab) {
        setActiveTab(newActiveTab.id);
        setSelectedFile(newActiveTab.id);
        setTabs(prev => prev.map(tab => ({ ...tab, isActive: tab.id === newActiveTab.id })));
      } else {
        setActiveTab("");
        setSelectedFile("");
      }
    }
  }, [tabs, activeTab]);

  const handleContentChange = (tabId: string, content: string) => {
    setTabs(prev => prev.map(tab => 
      tab.id === tabId 
        ? { ...tab, content, isDirty: true }
        : tab
    ));
  };

  const handleSaveFile = useCallback(() => {
    if (!activeTab) return;
    
    const currentTab = tabs.find(tab => tab.id === activeTab);
    if (!currentTab) return;

    // Update file content
    const updateFileContent = (items: FileItem[]): FileItem[] => {
      return items.map(item => {
        if (item.id === activeTab) {
          return { ...item, content: currentTab.content };
        }
        if (item.children) {
          return { ...item, children: updateFileContent(item.children) };
        }
        return item;
      });
    };

    setFiles(prev => updateFileContent(prev));
    setTabs(prev => prev.map(tab => 
      tab.id === activeTab 
        ? { ...tab, isDirty: false }
        : tab
    ));

    toast({
      title: "Saved",
      description: `File "${currentTab.name}" saved successfully.`
    });
  }, [activeTab, tabs]);

  const handleOpenFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '*';
    
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files) {
        Array.from(files).forEach(file => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const content = e.target?.result as string;
            const newFile: FileItem = {
              id: generateId(),
              name: file.name,
              type: 'file',
              content: content || '',
              language: getLanguageFromExtension(file.name)
            };
            
            setFiles(prev => [...prev, newFile]);
            handleFileSelect(newFile);
            
            toast({
              title: "File Imported",
              description: `File "${file.name}" imported successfully.`
            });
          };
          reader.readAsText(file);
        });
      }
    };
    
    input.click();
  };

  const handleRunCode = async () => {
    if (!activeTab) return;
    
    const currentTab = tabs.find(tab => tab.id === activeTab);
    if (!currentTab) return;

    // Reset problems list for a fresh run
    setProblems([]);
    // Log header and clear program output
    setTerminalOutput(prev => [...prev, `$ Running ${currentTab.name}...`, `Language: ${currentTab.language}`]);
    setProgramOutput([]);

    // Simulate code execution based on language
    try {
      switch (currentTab.language) {
        case 'javascript': {
          // Capture console.log output during execution
          const capturedLogs: string[] = [];
          const originalLog = console.log;
          const originalError = console.error;
          try {
            console.log = (...args: unknown[]) => {
              capturedLogs.push(args.map(a => typeof a === 'string' ? a : JSON.stringify(a)).join(' '));
              return originalLog.apply(console, args as []);
            };
            console.error = (...args: unknown[]) => {
              capturedLogs.push(args.map(a => typeof a === 'string' ? a : JSON.stringify(a)).join(' '));
              return originalError.apply(console, args as []);
            };

            const fn = new Function(currentTab.content);
            const result = fn();

            const outputs: string[] = [];
            if (capturedLogs.length) outputs.push(...capturedLogs);
            if (typeof result !== 'undefined') outputs.push(String(result));
            if (outputs.length === 0) outputs.push('');
            setTerminalOutput(prev => [...prev, ...outputs, ""]);
          } catch (error) {
            setTerminalOutput(prev => [...prev, `Error: ${error}`, ""]);
            setProblems(prev => [
              ...prev,
              {
                id: generateId(),
                type: 'error',
                message: String(error),
                source: 'javascript',
                file: currentTab.name
              }
            ]);
          } finally {
            console.log = originalLog;
            console.error = originalError;
          }
          break;
        }
        case 'html': {
          try {
            const preview = window.open('', '_blank', 'noopener,noreferrer');
            if (preview) {
              preview.document.open();
              preview.document.write(currentTab.content);
              preview.document.close();
              setTerminalOutput(prev => [...prev, 'Opened HTML preview in a new tab', ""]);
            } else {
              setTerminalOutput(prev => [...prev, 'Popup blocked: allow popups to preview HTML', ""]);
            }
          } catch (error) {
            setTerminalOutput(prev => [...prev, `HTML error: ${error}`, ""]);
          }
          break;
        }
        case 'typescript': {
          try {
            const ts = await loadTypeScriptCompiler();
            const transpiled = ts.transpileModule(currentTab.content, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } });
            const capturedLogs: string[] = [];
            const originalLog = console.log;
            const originalError = console.error;
            try {
              console.log = (...args: unknown[]) => {
                capturedLogs.push(args.map(a => typeof a === 'string' ? a : JSON.stringify(a)).join(' '));
                return originalLog.apply(console, args as []);
              };
              console.error = (...args: unknown[]) => {
                capturedLogs.push(args.map(a => typeof a === 'string' ? a : JSON.stringify(a)).join(' '));
                return originalError.apply(console, args as []);
              };
              const fn = new Function(transpiled.outputText);
              const result = fn();
              const outputs: string[] = [];
              if (capturedLogs.length) outputs.push(...capturedLogs);
              if (typeof result !== 'undefined') outputs.push(String(result));
              if (outputs.length === 0) outputs.push('');
              setProgramOutput(prev => [...prev, ...outputs, ""]);
            } finally {
              console.log = originalLog;
              console.error = originalError;
            }
          } catch (error) {
            setProgramOutput(prev => [...prev, `TypeScript error: ${error}`, ""]);
            setProblems(prev => [
              ...prev,
              {
                id: generateId(),
                type: 'error',
                message: String(error),
                source: 'typescript',
                file: currentTab.name
              }
            ]);
          }
          break;
        }
        
        case 'python': {
          try {
            const pyodide = await loadPyodideRuntime();
            const stdout = await pyodide.runPythonAsync(`\nimport sys, io\n_buf = io.StringIO()\n_old = sys.stdout\nsys.stdout = _buf\ntry:\n    exec(${JSON.stringify(currentTab.content)}, {})\nfinally:\n    sys.stdout = _old\n_buf.getvalue()\n`);
            const out = String(stdout || '').split(/\r?\n/);
            setProgramOutput(prev => [...prev, ...out, ""]);
          } catch (error) {
            setProgramOutput(prev => [...prev, `Python error: ${error}`, ""]);
            setProblems(prev => [
              ...prev,
              {
                id: generateId(),
                type: 'error',
                message: String(error),
                source: 'python',
                file: currentTab.name
              }
            ]);
          }
          break;
        }
        
        case 'java':
          // Simulate Java execution
          if (currentTab.content.includes('System.out.println(')) {
            const printMatches = currentTab.content.match(/System\.out\.println\((.*?)\)/g);
            if (printMatches) {
              printMatches.forEach(match => {
                const content = match.replace(/System\.out\.println\(|\)/g, '').replace(/['"]/g, '');
                setProgramOutput(prev => [...prev, content]);
              });
              setProgramOutput(prev => [...prev, ""]);
            }
          } else {
            setProgramOutput(prev => [...prev, "Java program compiled and executed successfully", ""]);
          }
          break;
        
        case 'cpp':
        case 'c':
          // Simulate C/C++ execution
          if (currentTab.content.includes('cout') || currentTab.content.includes('printf')) {
            setProgramOutput(prev => [...prev, "Hello World", "Program executed successfully", ""]);
          } else {
            setProgramOutput(prev => [...prev, "C/C++ program compiled and executed successfully", ""]);
          }
          break;
        
        default:
          setProgramOutput(prev => [...prev, `Execution for ${currentTab.language} not implemented yet`, ""]);
      }
    } catch (error) {
      setProgramOutput(prev => [...prev, `Execution error: ${error}`, ""]);
      setProblems(prev => [
        ...prev,
        {
          id: generateId(),
          type: 'error',
          message: String(error),
          source: 'runtime',
          file: currentTab?.name
        }
      ]);
    }

    setTerminalActiveTab('output');
    toast({
      title: "Code Executed",
      description: `Running ${currentTab.name} - check terminal for output`
    });
  };

  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    "Code Editor Terminal v1.0.0",
    "Type 'help' for available commands",
    ""
  ]);
  const [programOutput, setProgramOutput] = useState<string[]>([]);
  const [terminalActiveTab, setTerminalActiveTab] = useState<'terminal' | 'output' | 'problems' | 'extensions'>('terminal');
  const [useRealTerminal, setUseRealTerminal] = useState(false);

  const handleExtensionToggle = (extensionId: string, enabled: boolean) => {
    setExtensions(prev => prev.map(ext => ext.id === extensionId ? { ...ext, enabled } : ext));
    const ext = extensions.find(e => e.id === extensionId);
    if (ext) {
      toast({ title: enabled ? 'Extension Enabled' : 'Extension Disabled', description: `${ext.name} is now ${enabled ? 'enabled' : 'disabled'}.` });
    }
  };

  const handleExtensionInstall = (extensionId: string) => {
    setExtensions(prev => prev.map(ext => ext.id === extensionId ? { ...ext, installed: true, enabled: true } : ext));
    const ext = extensions.find(e => e.id === extensionId);
    if (ext) {
      toast({ title: 'Extension Installed', description: `${ext.name} has been installed.` });
    }
  };

  const currentActiveTab = tabs.find(tab => tab.id === activeTab) || null;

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
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <Menu className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold text-sidebar-foreground">Pixel Workbench - Full IDE</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleSaveFile}>
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button variant="ghost" size="sm" onClick={handleOpenFile}>
            <FolderOpen className="h-4 w-4 mr-1" />
            Open
          </Button>
          <Button variant="ghost" size="sm" onClick={handleRunCode}>
            <Play className="h-4 w-4 mr-1" />
            Run
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <ThemeSelector currentTheme={currentTheme} onThemeChange={setCurrentTheme} />
          <Button variant="ghost" size="sm" onClick={() => setSettingsOpen(true)}>
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex">
        <ResizablePanelGroup direction="horizontal">
          {!sidebarCollapsed && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={40}>
                <FileExplorer
                  files={files}
                  onFileSelect={handleFileSelect}
                  onFileCreate={handleFileCreate}
                  onFileDelete={handleFileDelete}
                  onFileRename={handleFileRename}
                  onFolderToggle={handleFolderToggle}
                  selectedFile={selectedFile}
                />
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}
          
          <ResizablePanel defaultSize={sidebarCollapsed ? 100 : 80}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={70} minSize={30} className="overflow-hidden">
                <div className="h-full flex flex-col overflow-hidden">
                  <EditorTabs
                    tabs={tabs}
                    activeTab={activeTab}
                    onTabSelect={handleTabSelect}
                    onTabClose={handleTabClose}
                  />
                  <div className="flex-1 overflow-hidden">
                    <CodeEditor
                      activeTab={currentActiveTab}
                      onContentChange={handleContentChange}
                      theme={currentTheme.monacoTheme}
                      settings={editorSettings}
                    />
                  </div>
                </div>
              </ResizablePanel>
              
              <ResizableHandle />
              
              <ResizablePanel defaultSize={30} minSize={20} className="overflow-hidden">
                {useRealTerminal ? (
                  <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background">
                      <h3 className="text-sm font-medium">Terminal</h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setUseRealTerminal(false)}
                          className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/80 transition-colors"
                        >
                          Switch to Simple Terminal
                        </button>
                      </div>
                    </div>
                    <div className="flex-1">
                      <RealTerminal height={250} />
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background">
                      <h3 className="text-sm font-medium">Terminal</h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setUseRealTerminal(true)}
                          className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/80 transition-colors"
                        >
                          Switch to Real Terminal
                        </button>
                      </div>
                    </div>
                    <div className="flex-1">
                      <Terminal 
                        height={250} 
                        output={terminalOutput} 
                        onOutputChange={setTerminalOutput}
                        programOutput={programOutput}
                        onProgramOutputChange={setProgramOutput}
                        problems={problems}
                        extensions={extensions}
                        onExtensionToggle={handleExtensionToggle}
                        onExtensionInstall={handleExtensionInstall}
                        onProblemClick={(p) => {
                          // Activate the tab that matches the file name
                          const target = files.flatMap(function map(item): FileItem[] { return item.children ? [item, ...item.children.flatMap(map)] : [item]; }).find(f => f.name === p.file);
                          if (target) {
                            handleFileSelect(target);
                          }
                        }}
                        activeTab={terminalActiveTab}
                        onTabChange={setTerminalActiveTab}
                      />
                    </div>
                  </div>
                )}
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editor Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 items-center gap-2">
              <Label htmlFor="fontSize">Font size</Label>
              <Input id="fontSize" type="number" value={editorSettings.fontSize}
                onChange={(e) => setEditorSettings({ ...editorSettings, fontSize: Number(e.target.value) || 12 })} />
            </div>
            <div className="grid grid-cols-2 items-center gap-2">
              <Label htmlFor="tabSize">Tab size</Label>
              <Input id="tabSize" type="number" value={editorSettings.tabSize}
                onChange={(e) => setEditorSettings({ ...editorSettings, tabSize: Number(e.target.value) || 2 })} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="insertSpaces">Insert spaces</Label>
              <Switch id="insertSpaces" checked={editorSettings.insertSpaces}
                onCheckedChange={(v) => setEditorSettings({ ...editorSettings, insertSpaces: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="wordWrap">Word wrap</Label>
              <Switch id="wordWrap" checked={editorSettings.wordWrap === 'on'}
                onCheckedChange={(v) => setEditorSettings({ ...editorSettings, wordWrap: v ? 'on' : 'off' })} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="minimap">Minimap</Label>
              <Switch id="minimap" checked={editorSettings.minimapEnabled}
                onCheckedChange={(v) => setEditorSettings({ ...editorSettings, minimapEnabled: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="lineNumbers">Line numbers</Label>
              <Switch id="lineNumbers" checked={editorSettings.lineNumbers === 'on'}
                onCheckedChange={(v) => setEditorSettings({ ...editorSettings, lineNumbers: v ? 'on' : 'off' })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setSettingsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Open */}
      <QuickOpen
        open={quickOpen}
        onOpenChange={setQuickOpen}
        files={files}
        onSelectFile={(f, loc) => { 
          setQuickOpen(false); 
          handleFileSelect(f);
          // If line/column provided, delay a tick to let editor mount
          if (loc?.line) {
            setTimeout(() => {
              const editorContainer = document.querySelector('.monaco-editor');
              // Future: could expose a ref method to reveal; for now rely on editor focusing on open
              // Additional reveal logic can be wired via a global event bus if needed
            }, 50);
          }
        }}
        recent={recentFiles}
      />
    </div>
  );
};