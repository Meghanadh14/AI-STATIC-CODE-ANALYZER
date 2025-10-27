import React from 'react';

const MinimalIDE = () => {
  return (
    <div className="h-full flex flex-col bg-background">
      {/* Top Toolbar */}
      <div className="h-12 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90">
            Save
          </button>
          <button className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80">
            Run
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-64 bg-sidebar border-r border-sidebar-border">
          <div className="p-4">
            <h3 className="text-sm font-medium text-sidebar-foreground mb-3">Files</h3>
            <div className="space-y-1">
              <div className="p-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent rounded cursor-pointer">
                📄 welcome.md
              </div>
              <div className="p-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent rounded cursor-pointer">
                📁 src/
              </div>
              <div className="p-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent rounded cursor-pointer">
                📁 public/
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Editor Tabs */}
          <div className="h-10 bg-tab-background border-b border-tab-border flex items-center">
            <div className="px-4 py-2 text-sm bg-tab-active-background text-tab-active-foreground border-r border-tab-border">
              welcome.md
            </div>
          </div>

          {/* Editor Area */}
          <div className="flex-1 bg-editor-background p-4 overflow-auto">
            <div className="text-editor-foreground font-mono">
              <h1 className="text-2xl font-bold mb-4">Welcome to Pixel Workbench!</h1>
              <p className="mb-2">A modern web-based IDE with:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>Monaco Editor (VS Code editor)</li>
                <li>Real terminal with xterm.js</li>
                <li>File management</li>
                <li>Multi-language support</li>
                <li>Theme switching</li>
              </ul>
              
              <div className="mt-6 p-4 bg-muted rounded border">
                <p className="text-sm text-muted-foreground">
                  ✅ If you can see this interface, the basic IDE structure is working!
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Panel */}
          <div className="h-64 bg-terminal-background border-t border-terminal-border">
            <div className="p-4">
              <h3 className="text-terminal-foreground font-medium mb-2">Terminal</h3>
              <div className="bg-black/20 p-3 rounded font-mono text-sm text-terminal-foreground">
                <div className="text-green-400">$ welcome</div>
                <div>Pixel Workbench Terminal is ready!</div>
                <div className="text-green-400">$ _</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MinimalIDE;