import React from 'react';

const SimpleApp = () => {
  return (
    <div className="min-h-screen bg-background text-foreground p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Pixel Workbench</h1>
        <div className="bg-card p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Modern Web-Based IDE</h2>
          <p className="text-muted-foreground mb-4">
            A powerful development environment with real terminal capabilities.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted/50 p-4 rounded-md">
              <h3 className="font-medium mb-2">Code Editor</h3>
              <p className="text-sm text-muted-foreground">
                Monaco-powered editor with syntax highlighting
              </p>
            </div>
            <div className="bg-muted/50 p-4 rounded-md">
              <h3 className="font-medium mb-2">Real Terminal</h3>
              <p className="text-sm text-muted-foreground">
                Execute commands with xterm.js integration
              </p>
            </div>
            <div className="bg-muted/50 p-4 rounded-md">
              <h3 className="font-medium mb-2">File Explorer</h3>
              <p className="text-sm text-muted-foreground">
                Browse and manage your project files
              </p>
            </div>
          </div>
          
          <div className="mt-6 space-x-2">
            <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90">
              Open Editor
            </button>
            <button className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/80">
              View Docs
            </button>
          </div>
        </div>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>If you can see this interface, Tailwind CSS is working correctly.</p>
          <p className="mt-2">Ready to load the full IDE interface.</p>
        </div>
      </div>
    </div>
  );
};

export default SimpleApp;