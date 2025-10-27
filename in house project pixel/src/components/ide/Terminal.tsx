import { useState, useRef, useEffect } from "react";
import { Terminal as TerminalIcon, Play, Square, Trash2, Settings, AlertTriangle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Problem, Extension } from "@/types/ide";

interface TerminalProps {
  height: number;
  output?: string[]; // terminal command log
  onOutputChange?: (output: string[]) => void;
  programOutput?: string[]; // program run output
  onProgramOutputChange?: (output: string[]) => void;
  problems?: Problem[];
  extensions?: Extension[];
  onExtensionToggle?: (extensionId: string, enabled: boolean) => void;
  onExtensionInstall?: (extensionId: string) => void;
  onProblemClick?: (problem: Problem) => void;
  activeTab?: 'terminal' | 'output' | 'problems' | 'extensions';
  onTabChange?: (tab: 'terminal' | 'output' | 'problems' | 'extensions') => void;
}

export const Terminal = ({ 
  height, 
  output: externalOutput, 
  onOutputChange,
  programOutput = [],
  onProgramOutputChange,
  problems = [],
  extensions = [],
  onExtensionToggle,
  onExtensionInstall,
  onProblemClick,
  activeTab,
  onTabChange
}: TerminalProps) => {
  const [internalOutput, setInternalOutput] = useState<string[]>([
    "Code Editor Terminal v1.0.0",
    "Type 'help' for available commands",
    ""
  ]);
  
  // Use external output if provided, otherwise use internal
  const output = externalOutput || internalOutput;
  const setOutput = onOutputChange || setInternalOutput;
  const [command, setCommand] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const outputRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'terminal' | 'output' | 'problems' | 'extensions'>(activeTab || 'terminal');

  const scrollToBottom = () => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [output]);

  useEffect(() => {
    if (activeTab) setTab(activeTab);
  }, [activeTab]);

  const executeCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim();
    if (!trimmedCmd) return;

    // Add command to history
    setCommandHistory(prev => [...prev, trimmedCmd]);
    setHistoryIndex(-1);

    // Execute command
    try {
      switch (trimmedCmd.toLowerCase()) {
        case 'help': {
          const helpOutput = [
            ...output,
            `$ ${trimmedCmd}`,
            "Available commands:",
            "  help     - Show this help message",
            "  clear    - Clear terminal output",
            "  echo     - Echo text",
            "  date     - Show current date",
            "  pwd      - Show current directory",
            "  ls       - List directory contents",
            "  npm install <package> - Install npm package",
            "  pip install <package> - Install Python package",
            ""
          ];
          if (onOutputChange) {
            onOutputChange(helpOutput);
          } else {
            setInternalOutput(helpOutput);
          }
          break;
        }
        
        case 'clear': {
          if (onOutputChange) {
            onOutputChange([]);
          } else {
            setInternalOutput([]);
          }
          break;
        }
        
        case 'date': {
          const dateOutput = [...output, `$ ${trimmedCmd}`, new Date().toString(), ""];
          if (onOutputChange) {
            onOutputChange(dateOutput);
          } else {
            setInternalOutput(dateOutput);
          }
          break;
        }
        
        case 'pwd': {
          const pwdOutput = [...output, `$ ${trimmedCmd}`, "/workspace", ""];
          if (onOutputChange) {
            onOutputChange(pwdOutput);
          } else {
            setInternalOutput(pwdOutput);
          }
          break;
        }
        
        case 'ls': {
          const lsOutput = [
            ...output,
            `$ ${trimmedCmd}`,
            "src/",
            "public/",
            "package.json",
            "README.md",
            ""
          ];
          if (onOutputChange) {
            onOutputChange(lsOutput);
          } else {
            setInternalOutput(lsOutput);
          }
          break;
        }
        
        default: {
          if (trimmedCmd.startsWith('echo ')) {
            const text = trimmedCmd.substring(5);
            const echoOutput = [...output, `$ ${trimmedCmd}`, text, ""];
            if (onOutputChange) {
              onOutputChange(echoOutput);
            } else {
              setInternalOutput(echoOutput);
            }
          } else if (trimmedCmd.startsWith('npm install ')) {
            const packageName = trimmedCmd.substring(12);
            const npmOutput = [
              ...output,
              `$ ${trimmedCmd}`,
              `Installing ${packageName}...`,
              `+ ${packageName}@latest`,
              `added 1 package in 0.5s`,
              ""
            ];
            if (onOutputChange) {
              onOutputChange(npmOutput);
            } else {
              setInternalOutput(npmOutput);
            }
          } else if (trimmedCmd.startsWith('pip install ')) {
            const packageName = trimmedCmd.substring(12);
            const pipOutput = [
              ...output,
              `$ ${trimmedCmd}`,
              `Collecting ${packageName}`,
              `Downloading ${packageName}-1.0.0-py3-none-any.whl`,
              `Installing collected packages: ${packageName}`,
              `Successfully installed ${packageName}-1.0.0`,
              ""
            ];
            if (onOutputChange) {
              onOutputChange(pipOutput);
            } else {
              setInternalOutput(pipOutput);
            }
          } else {
            const errorOutput = [...output, `$ ${trimmedCmd}`, `Command not found: ${trimmedCmd}`, ""];
            if (onOutputChange) {
              onOutputChange(errorOutput);
            } else {
              setInternalOutput(errorOutput);
            }
          }
          break;
        }
      }
    } catch (error) {
      const errorOutput = [...output, `$ ${trimmedCmd}`, `Error: ${error}`, ""];
      if (onOutputChange) {
        onOutputChange(errorOutput);
      } else {
        setInternalOutput(errorOutput);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeCommand(command);
      setCommand("");
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCommand(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setCommand("");
        } else {
          setHistoryIndex(newIndex);
          setCommand(commandHistory[newIndex]);
        }
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-terminal text-terminal-foreground overflow-hidden rounded-lg shadow-sm border border-terminal-border">
      <Tabs value={tab} onValueChange={(v) => { 
        const tabValue = v as 'terminal' | 'output' | 'problems' | 'extensions';
        setTab(tabValue); 
        onTabChange?.(tabValue); 
      }} className="h-full flex flex-col">
        <div className="px-3 py-2 border-b border-terminal-border/80">
          <TabsList className="flex w-full justify-start gap-5 bg-transparent p-0">
            <TabsTrigger
              value="terminal"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-tab-foreground/90 data-[state=active]:text-tab-active-foreground bg-transparent hover:bg-white/5 data-[state=active]:bg-white/10 transition-colors"
            >
              <TerminalIcon className="h-4 w-4" />
              Terminal
            </TabsTrigger>
            <TabsTrigger
              value="output"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-tab-foreground/90 data-[state=active]:text-tab-active-foreground bg-transparent hover:bg-white/5 data-[state=active]:bg-white/10 transition-colors"
            >
              <Square className="h-4 w-4" />
              Output
            </TabsTrigger>
            <TabsTrigger
              value="problems"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-tab-foreground/90 data-[state=active]:text-tab-active-foreground bg-transparent hover:bg-white/5 data-[state=active]:bg-white/10 transition-colors"
            >
              <AlertTriangle className="h-4 w-4" />
              Problems
            </TabsTrigger>
            <TabsTrigger
              value="extensions"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-tab-foreground/90 data-[state=active]:text-tab-active-foreground bg-transparent hover:bg-white/5 data-[state=active]:bg-white/10 transition-colors"
            >
              <Package className="h-4 w-4" />
              Extensions
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="terminal" className="flex-1 flex flex-col mt-0 p-0 overflow-hidden">
          <div className="flex-1 overflow-auto p-4 font-mono text-[13px] sm:text-sm text-terminal-foreground leading-relaxed" ref={outputRef}>
            {output.map((line, index) => {
              const isError = /^Error:/i.test(line) || /not found/i.test(line);
              const isSuccess = /success|installed|added|completed|executed/i.test(line);
              return (
                <div
                  key={index}
                  className={`whitespace-pre-wrap ${isError ? 'text-red-400' : isSuccess ? 'text-emerald-400' : 'text-terminal-foreground'}`}
                >
                  {line}
                </div>
              );
            })}
          </div>

          <div className="border-t border-terminal-border p-3 bg-terminal/50">
            <div className="flex items-center gap-2">
              <span className="text-primary font-mono text-sm">$</span>
              <Input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border border-tab-border text-terminal-foreground font-mono text-sm placeholder:text-terminal-foreground/60 h-9 px-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                placeholder="Enter command..."
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="output" className="flex-1 mt-0 p-0 overflow-hidden">
          <div className="h-full p-4 font-mono text-[13px] sm:text-sm text-terminal-foreground overflow-auto leading-relaxed">
            {programOutput && programOutput.length > 0 ? (
              programOutput.map((line, index) => (
                <div key={index} className="whitespace-pre-wrap">
                  {line}
                </div>
              ))
            ) : (
              <div className="text-muted-foreground">Program output will appear here...</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="problems" className="flex-1 mt-0 p-0 overflow-hidden">
          <div className="h-full p-4 overflow-auto">
            {problems.length > 0 ? (
              <div className="space-y-2">
                {problems.map((problem) => (
                  <div
                    key={problem.id}
                    className="flex items-start gap-2 p-3 rounded-lg border border-tab-border cursor-pointer hover:bg-tab transition-colors"
                    onClick={() => onProblemClick?.(problem)}
                  >
                    <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                      problem.type === 'error' ? 'text-red-500' : 
                      problem.type === 'warning' ? 'text-yellow-500' : 'text-blue-500'
                    }`} />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-foreground">
                        {problem.file && `${problem.file}:`}
                        {problem.line && `${problem.line}:`}
                        {problem.column && `${problem.column} `}
                        {problem.source && `[${problem.source}] `}
                        {problem.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground text-center mt-8">
                No problems detected
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="extensions" className="flex-1 mt-0 p-0 overflow-hidden">
          <div className="h-full p-4 overflow-auto">
            <div className="space-y-3">
              {extensions.map((extension) => (
                <div key={extension.id} className="flex items-center justify-between p-4 border border-terminal-border rounded-lg bg-white/5">
                  <div className="flex-1">
                    <div className="font-medium text-terminal-foreground">{extension.name}</div>
                    <div className="text-sm text-terminal-foreground/70">{extension.description}</div>
                    <div className="text-xs text-terminal-foreground/60">
                      {extension.publisher} • v{extension.version}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!extension.installed ? (
                      <Button
                        size="sm"
                        className="rounded-full bg-white/10 hover:bg-white/20 text-terminal-foreground border border-terminal-border"
                        onClick={() => onExtensionInstall?.(extension.id)}
                      >
                        Install
                      </Button>
                    ) : (
                      <Button
                        variant={extension.enabled ? "default" : "secondary"}
                        size="sm"
                        className={`rounded-full ${extension.enabled ? 'bg-white/10 hover:bg-white/20 text-terminal-foreground border border-terminal-border' : 'bg-white/5 hover:bg-white/10 text-terminal-foreground border border-terminal-border'}`}
                        onClick={() => onExtensionToggle?.(extension.id, !extension.enabled)}
                      >
                        {extension.enabled ? "Disable" : "Enable"}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};