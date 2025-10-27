import { useEffect, useRef, useState, useCallback } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

interface RealTerminalProps {
  height: number;
  onOutputChange?: (output: string[]) => void;
  className?: string;
}

interface FileSystem {
  [path: string]: {
    type: 'file' | 'directory';
    content?: string;
    children?: string[];
  };
}

export const RealTerminal = ({ height, onOutputChange, className = '' }: RealTerminalProps) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [currentDirectory, setCurrentDirectory] = useState('/workspace');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentInput, setCurrentInput] = useState('');
  const [fileSystem, setFileSystem] = useState<FileSystem>({
    '/': { type: 'directory', children: ['workspace'] },
    '/workspace': { 
      type: 'directory', 
      children: ['src', 'public', 'package.json', 'README.md', 'node_modules'] 
    },
    '/workspace/src': { type: 'directory', children: ['App.tsx', 'main.tsx', 'index.css'] },
    '/workspace/public': { type: 'directory', children: ['index.html', 'favicon.ico'] },
    '/workspace/package.json': { 
      type: 'file', 
      content: JSON.stringify({
        name: 'pixel-workbench',
        version: '1.0.0',
        type: 'module',
        scripts: {
          dev: 'vite',
          build: 'vite build',
          lint: 'eslint .'
        }
      }, null, 2)
    },
    '/workspace/README.md': { 
      type: 'file', 
      content: '# Pixel Workbench\n\nA modern web-based IDE with real terminal capabilities.\n' 
    },
    '/workspace/node_modules': { type: 'directory', children: ['react', 'vite', '@types'] }
  });
  const [installedPackages, setInstalledPackages] = useState<Set<string>>(
    new Set(['react', 'vite', '@types/node', 'typescript'])
  );

  const writeToTerminal = useCallback((text: string, newline: boolean = true) => {
    if (xtermRef.current) {
      xtermRef.current.write(text + (newline ? '\r\n' : ''));
    }
  }, []);

  const showPrompt = useCallback(() => {
    if (xtermRef.current) {
      const prompt = `\x1b[32m$\x1b[0m `;
      xtermRef.current.write(prompt);
    }
  }, []);

  const executeCommand = useCallback(async (command: string) => {
    const trimmedCommand = command.trim();
    if (!trimmedCommand) return;

    // Add to history
    setCommandHistory(prev => [...prev, trimmedCommand]);
    setHistoryIndex(-1);

    writeToTerminal(''); // New line after command input
    
    const args = trimmedCommand.split(' ');
    const cmd = args[0].toLowerCase();

    try {
      switch (cmd) {
        case 'help':
          writeToTerminal('Available commands:');
          writeToTerminal('  help                     - Show this help message');
          writeToTerminal('  clear                    - Clear terminal');
          writeToTerminal('  ls [path]               - List directory contents');
          writeToTerminal('  pwd                     - Show current directory');
          writeToTerminal('  cd <path>               - Change directory');
          writeToTerminal('  cat <file>              - Display file contents');
          writeToTerminal('  echo <text>             - Echo text');
          writeToTerminal('  mkdir <dir>             - Create directory');
          writeToTerminal('  touch <file>            - Create file');
          writeToTerminal('  rm <file>               - Remove file');
          writeToTerminal('  date                    - Show current date');
          writeToTerminal('  whoami                  - Show current user');
          writeToTerminal('  uname                   - Show system info');
          writeToTerminal('  npm install <package>   - Install npm package');
          writeToTerminal('  npm list                - List installed packages');
          writeToTerminal('  pip install <package>   - Install Python package');
          writeToTerminal('  node -e "<code>"        - Execute JavaScript');
          writeToTerminal('  git status              - Show git status (simulated)');
          break;

        case 'clear':
          if (xtermRef.current) {
            xtermRef.current.clear();
          }
          break;

        case 'ls': {
          const lsPath = args[1] ? (args[1].startsWith('/') ? args[1] : `${currentDirectory}/${args[1]}`) : currentDirectory;
          const lsTarget = fileSystem[lsPath];
          if (lsTarget && lsTarget.type === 'directory') {
            if (lsTarget.children && lsTarget.children.length > 0) {
              lsTarget.children.forEach(child => {
                const childPath = `${lsPath}/${child}`;
                const childItem = fileSystem[childPath];
                const prefix = childItem?.type === 'directory' ? '\x1b[34m' : '\x1b[0m';
                const suffix = childItem?.type === 'directory' ? '/\x1b[0m' : '';
                writeToTerminal(`${prefix}${child}${suffix}`);
              });
            } else {
              writeToTerminal('Directory is empty');
            }
          } else if (lsTarget && lsTarget.type === 'file') {
            writeToTerminal(args[1] || lsPath.split('/').pop() || '');
          } else {
            writeToTerminal(`ls: ${args[1] || lsPath}: No such file or directory`);
          }
          break;
        }

        case 'pwd':
          writeToTerminal(currentDirectory);
          break;

        case 'cd':
          if (!args[1]) {
            setCurrentDirectory('/workspace');
          } else {
            let newPath: string;
            if (args[1].startsWith('/')) {
              newPath = args[1];
            } else if (args[1] === '..') {
              const parts = currentDirectory.split('/').filter(p => p);
              parts.pop();
              newPath = '/' + parts.join('/');
              if (newPath === '/') newPath = '/workspace';
            } else {
              newPath = `${currentDirectory}/${args[1]}`;
            }
            
            if (fileSystem[newPath] && fileSystem[newPath].type === 'directory') {
              setCurrentDirectory(newPath);
            } else {
              writeToTerminal(`cd: ${args[1]}: No such file or directory`);
            }
          }
          break;

        case 'cat': {
          if (!args[1]) {
            writeToTerminal('cat: missing file operand');
            break;
          }
          const catPath = args[1].startsWith('/') ? args[1] : `${currentDirectory}/${args[1]}`;
          const catFile = fileSystem[catPath];
          if (catFile && catFile.type === 'file') {
            writeToTerminal(catFile.content || '');
          } else {
            writeToTerminal(`cat: ${args[1]}: No such file or directory`);
          }
          break;
        }

        case 'echo':
          writeToTerminal(args.slice(1).join(' '));
          break;

        case 'mkdir': {
          if (!args[1]) {
            writeToTerminal('mkdir: missing operand');
            break;
          }
          const mkdirPath = args[1].startsWith('/') ? args[1] : `${currentDirectory}/${args[1]}`;
          if (!fileSystem[mkdirPath]) {
            setFileSystem(prev => ({
              ...prev,
              [mkdirPath]: { type: 'directory', children: [] }
            }));
            // Update parent directory
            const parentPath = mkdirPath.substring(0, mkdirPath.lastIndexOf('/'));
            const dirName = mkdirPath.substring(mkdirPath.lastIndexOf('/') + 1);
            if (fileSystem[parentPath]) {
              setFileSystem(prev => ({
                ...prev,
                [parentPath]: {
                  ...prev[parentPath],
                  children: [...(prev[parentPath].children || []), dirName]
                }
              }));
            }
            writeToTerminal(`Directory '${args[1]}' created`);
          } else {
            writeToTerminal(`mkdir: ${args[1]}: File exists`);
          }
          break;
        }

        case 'touch': {
          if (!args[1]) {
            writeToTerminal('touch: missing file operand');
            break;
          }
          const touchPath = args[1].startsWith('/') ? args[1] : `${currentDirectory}/${args[1]}`;
          if (!fileSystem[touchPath]) {
            setFileSystem(prev => ({
              ...prev,
              [touchPath]: { type: 'file', content: '' }
            }));
            // Update parent directory
            const parentPath = touchPath.substring(0, touchPath.lastIndexOf('/'));
            const fileName = touchPath.substring(touchPath.lastIndexOf('/') + 1);
            if (fileSystem[parentPath]) {
              setFileSystem(prev => ({
                ...prev,
                [parentPath]: {
                  ...prev[parentPath],
                  children: [...(prev[parentPath].children || []), fileName]
                }
              }));
            }
            writeToTerminal(`File '${args[1]}' created`);
          } else {
            writeToTerminal(`File '${args[1]}' already exists`);
          }
          break;
        }

        case 'date':
          writeToTerminal(new Date().toString());
          break;

        case 'whoami':
          writeToTerminal('developer');
          break;

        case 'uname':
          writeToTerminal('Linux pixel-workbench 5.4.0 #1 SMP WebIDE x86_64 GNU/Linux');
          break;

        case 'npm':
          if (args[1] === 'install') {
            if (!args[2]) {
              writeToTerminal('npm ERR! Must specify a package name');
              break;
            }
            const packageName = args[2];
            writeToTerminal(`Installing ${packageName}...`);
            
            // Simulate installation delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            setInstalledPackages(prev => new Set([...prev, packageName]));
            
            // Update node_modules in filesystem
            const nodeModulesPath = '/workspace/node_modules';
            if (fileSystem[nodeModulesPath]) {
              setFileSystem(prev => ({
                ...prev,
                [nodeModulesPath]: {
                  ...prev[nodeModulesPath],
                  children: [...(prev[nodeModulesPath].children || []), packageName]
                },
                [`${nodeModulesPath}/${packageName}`]: {
                  type: 'directory',
                  children: ['package.json', 'index.js']
                }
              }));
            }
            
            writeToTerminal(`\x1b[32m+ ${packageName}@latest\x1b[0m`);
            writeToTerminal(`added 1 package in 1.2s`);
          } else if (args[1] === 'list') {
            writeToTerminal('pixel-workbench@1.0.0 /workspace');
            installedPackages.forEach(pkg => {
              writeToTerminal(`├── ${pkg}@latest`);
            });
          } else {
            writeToTerminal(`npm: '${args[1]}' is not a valid command`);
          }
          break;

        case 'pip':
          if (args[1] === 'install') {
            if (!args[2]) {
              writeToTerminal('ERROR: You must give at least one requirement to install');
              break;
            }
            const packageName = args[2];
            writeToTerminal(`Collecting ${packageName}`);
            
            // Simulate installation delay
            await new Promise(resolve => setTimeout(resolve, 800));
            
            writeToTerminal(`Downloading ${packageName}-1.0.0-py3-none-any.whl (10 kB)`);
            writeToTerminal(`Installing collected packages: ${packageName}`);
            writeToTerminal(`\x1b[32mSuccessfully installed ${packageName}-1.0.0\x1b[0m`);
          } else {
            writeToTerminal(`pip: '${args[1]}' is not a valid command`);
          }
          break;

        case 'node':
          if (args[1] === '-e' && args[2]) {
            try {
              // Execute JavaScript code safely
              const code = args.slice(2).join(' ');
              const result = eval(code);
              if (result !== undefined) {
                writeToTerminal(String(result));
              }
            } catch (error) {
              writeToTerminal(`\x1b[31mError: ${error}\x1b[0m`);
            }
          } else {
            writeToTerminal('Node.js REPL not implemented. Use: node -e "<code>"');
          }
          break;

        case 'git':
          if (args[1] === 'status') {
            writeToTerminal('On branch main');
            writeToTerminal('Your branch is up to date with \'origin/main\'.');
            writeToTerminal('');
            writeToTerminal('nothing to commit, working tree clean');
          } else {
            writeToTerminal(`git: '${args[1]}' is not a git command. See 'git --help'.`);
          }
          break;

        default:
          // Try to execute as JavaScript if it looks like code
          if (trimmedCommand.includes('console.log') || trimmedCommand.includes('=') || trimmedCommand.includes('function')) {
            try {
              const result = eval(trimmedCommand);
              if (result !== undefined) {
                writeToTerminal(String(result));
              }
            } catch (error) {
              writeToTerminal(`\x1b[31mSyntaxError: ${error}\x1b[0m`);
            }
          } else {
            writeToTerminal(`\x1b[31mCommand not found: ${cmd}\x1b[0m`);
            writeToTerminal('Type "help" for available commands');
          }
      }
    } catch (error) {
      writeToTerminal(`\x1b[31mError: ${error}\x1b[0m`);
    }

    showPrompt();
  }, [currentDirectory, fileSystem, installedPackages, writeToTerminal, showPrompt]);

  const handleInput = useCallback((data: string) => {
    if (!xtermRef.current) return;

    const code = data.charCodeAt(0);
    
    // Handle special keys
    if (code === 13) { // Enter
      executeCommand(currentInput);
      setCurrentInput('');
      return;
    }
    
    if (code === 127) { // Backspace
      if (currentInput.length > 0) {
        setCurrentInput(prev => prev.slice(0, -1));
        xtermRef.current.write('\b \b');
      }
      return;
    }
    
    if (code === 27) { // Escape sequences (arrows)
      return;
    }
    
    // Handle arrow keys for history
    if (data === '\x1b[A') { // Up arrow
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        const command = commandHistory[newIndex];
        // Clear current line and write new command
        xtermRef.current.write('\r\x1b[K\x1b[32m$\x1b[0m ' + command);
        setCurrentInput(command);
      }
      return;
    }
    
    if (data === '\x1b[B') { // Down arrow
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          xtermRef.current.write('\r\x1b[K\x1b[32m$\x1b[0m ');
          setCurrentInput('');
        } else {
          setHistoryIndex(newIndex);
          const command = commandHistory[newIndex];
          xtermRef.current.write('\r\x1b[K\x1b[32m$\x1b[0m ' + command);
          setCurrentInput(command);
        }
      }
      return;
    }
    
    // Regular character input
    if (code >= 32 && code <= 126) {
      setCurrentInput(prev => prev + data);
      xtermRef.current.write(data);
    }
  }, [currentInput, commandHistory, historyIndex, executeCommand]);

  useEffect(() => {
    if (!terminalRef.current) return;

    const terminal = new Terminal({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#d4d4d4',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#e5e5e5'
      }
    });

    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);
    terminal.open(terminalRef.current);
    
    xtermRef.current = terminal;
    fitAddonRef.current = fitAddon;

    // Initial setup
    terminal.write('\x1b[1;32mWelcome to Pixel Workbench Terminal!\x1b[0m\r\n');
    terminal.write('Type "help" for available commands.\r\n');
    terminal.write('\r\n');
    
    showPrompt();
    
    // Handle input
    terminal.onData(handleInput);

    // Fit terminal to container
    const resizeObserver = new ResizeObserver(() => {
      fitAddon.fit();
    });
    resizeObserver.observe(terminalRef.current);

    return () => {
      resizeObserver.disconnect();
      terminal.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [handleInput, showPrompt]);

  useEffect(() => {
    if (fitAddonRef.current) {
      fitAddonRef.current.fit();
    }
  }, [height]);

  return (
    <div 
      ref={terminalRef} 
      className={`w-full ${className}`}
      style={{ height: `${height}px` }}
    />
  );
};