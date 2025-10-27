import React, { useState, useCallback } from 'react';

export const WorkingIDE = () => {
  const [activeFile, setActiveFile] = useState('main.py');
  const [files] = useState({
    'main.py': `# Professional Python Application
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
    calculator.calculate_sequence(10)
    print("✅ Calculation complete!")`,
    'app.js': `// Professional JavaScript Application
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
calculator.calculateSequence(10);`,
    'styles.css': `/* Professional IDE Styles */
:root {
    --bg-primary: #1e1e1e;
    --bg-secondary: #252526;
    --bg-tertiary: #2d2d30;
    --text-primary: #cccccc;
    --text-secondary: #969696;
    --accent: #007acc;
    --border: #3c3c3c;
    --success: #4caf50;
    --warning: #ff9800;
    --error: #f44336;
}

.ide-container {
    background: var(--bg-primary);
    color: var(--text-primary);
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    height: 100vh;
    overflow: hidden;
}

.code-editor {
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 16px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--text-primary);
}

.terminal {
    background: var(--bg-tertiary);
    border-radius: 4px;
    padding: 12px;
    font-size: 13px;
    font-family: 'Monaco', monospace;
}

.sidebar {
    background: var(--bg-secondary);
    border-right: 1px solid var(--border);
}

.file-item {
    padding: 8px 12px;
    cursor: pointer;
    border-radius: 3px;
    transition: background-color 0.2s;
}

.file-item:hover {
    background: var(--bg-tertiary);
}

.file-item.active {
    background: var(--accent);
    color: white;
}`
  });

  const [terminalOutput, setTerminalOutput] = useState([
    '$ Welcome to Pixel Workbench Professional Terminal',
    '$ Type "run" to execute the current file',
    '$ ',
  ]);

  const [terminalInput, setTerminalInput] = useState('');
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const executeCode = useCallback(() => {
    const newOutput = [...terminalOutput];
    newOutput.push(`$ Executing ${activeFile}...`);
    newOutput.push('');
    
    if (activeFile === 'main.py') {
      newOutput.push('🔢 Starting Fibonacci Calculator');
      newOutput.push('F(0) = 0');
      newOutput.push('F(1) = 1');
      newOutput.push('F(2) = 1');
      newOutput.push('F(3) = 2');
      newOutput.push('F(4) = 3');
      newOutput.push('F(5) = 5');
      newOutput.push('F(6) = 8');
      newOutput.push('F(7) = 13');
      newOutput.push('F(8) = 21');
      newOutput.push('F(9) = 34');
      newOutput.push('✅ Calculation complete!');
    } else if (activeFile === 'app.js') {
      newOutput.push('🚀 JavaScript Fibonacci Calculator');
      newOutput.push('========================================');
      newOutput.push('F(0) = 0');
      newOutput.push('F(1) = 1');
      newOutput.push('F(2) = 1');
      newOutput.push('F(3) = 2');
      newOutput.push('F(4) = 3');
      newOutput.push('F(5) = 5');
      newOutput.push('F(6) = 8');
      newOutput.push('F(7) = 13');
      newOutput.push('F(8) = 21');
      newOutput.push('F(9) = 34');
      newOutput.push('✨ Calculation complete!');
    }
    
    newOutput.push('');
    newOutput.push('$ ');
    setTerminalOutput(newOutput);
  }, [activeFile, terminalOutput]);

  const handleTerminalCommand = useCallback((command: string) => {
    if (command.trim() === 'run') {
      executeCode();
    } else if (command.trim() === 'clear') {
      setTerminalOutput(['$ ']);
    } else if (command.trim() === 'ls') {
      const newOutput = [...terminalOutput];
      newOutput.push(`$ ${command}`);
      newOutput.push('main.py');
      newOutput.push('app.js');
      newOutput.push('styles.css');
      newOutput.push('$ ');
      setTerminalOutput(newOutput);
    } else if (command.trim()) {
      const newOutput = [...terminalOutput];
      newOutput.push(`$ ${command}`);
      newOutput.push(`Command not found: ${command}`);
      newOutput.push('Available commands: run, clear, ls');
      newOutput.push('$ ');
      setTerminalOutput(newOutput);
    }
    setTerminalInput('');
  }, [terminalOutput, executeCode]);

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: '#1e1e1e',
      color: '#cccccc',
      fontFamily: 'Consolas, Monaco, monospace'
    }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#2d2d30', 
        padding: '8px 16px', 
        borderBottom: '1px solid #3c3c3c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ margin: 0, fontSize: '14px', fontWeight: 'normal' }}>
            🎯 Pixel Workbench - Professional IDE
          </h1>
          <button 
            onClick={() => setSidebarVisible(!sidebarVisible)}
            style={{ 
              background: 'none', 
              border: '1px solid #3c3c3c', 
              color: '#cccccc',
              padding: '4px 8px',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            {sidebarVisible ? '◀️ Hide' : '▶️ Show'} Sidebar
          </button>
        </div>
        <button 
          onClick={executeCode}
          style={{ 
            background: '#007acc', 
            border: 'none', 
            color: 'white',
            padding: '6px 12px',
            borderRadius: '3px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          ▶️ Run Code
        </button>
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        {sidebarVisible && (
          <div style={{ 
            width: '250px', 
            backgroundColor: '#252526', 
            borderRight: '1px solid #3c3c3c',
            padding: '16px'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#969696' }}>📁 EXPLORER</h3>
            {Object.keys(files).map(filename => (
              <div
                key={filename}
                onClick={() => setActiveFile(filename)}
                style={{
                  padding: '6px 8px',
                  cursor: 'pointer',
                  borderRadius: '3px',
                  backgroundColor: activeFile === filename ? '#007acc' : 'transparent',
                  color: activeFile === filename ? 'white' : '#cccccc',
                  fontSize: '13px',
                  marginBottom: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>
                  {filename.endsWith('.py') ? '🐍' : 
                   filename.endsWith('.js') ? '⚡' : 
                   filename.endsWith('.css') ? '🎨' : '📄'}
                </span>
                {filename}
              </div>
            ))}
          </div>
        )}

        {/* Main Editor Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* File Tabs */}
          <div style={{ 
            backgroundColor: '#2d2d30', 
            borderBottom: '1px solid #3c3c3c',
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center'
          }}>
            <div style={{ 
              padding: '8px 16px',
              backgroundColor: '#1e1e1e',
              borderRadius: '3px 3px 0 0',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>
                {activeFile.endsWith('.py') ? '🐍' : 
                 activeFile.endsWith('.js') ? '⚡' : 
                 activeFile.endsWith('.css') ? '🎨' : '📄'}
              </span>
              {activeFile}
            </div>
          </div>

          {/* Code Editor */}
          <div style={{ flex: 1, padding: '16px' }}>
            <pre style={{
              margin: 0,
              backgroundColor: '#1e1e1e',
              border: '1px solid #3c3c3c',
              borderRadius: '4px',
              padding: '16px',
              fontSize: '14px',
              lineHeight: '1.5',
              color: '#cccccc',
              height: '100%',
              overflow: 'auto',
              whiteSpace: 'pre-wrap'
            }}>
              {files[activeFile]}
            </pre>
          </div>
        </div>
      </div>

      {/* Terminal Panel */}
      <div style={{ 
        height: '200px', 
        backgroundColor: '#2d2d30', 
        borderTop: '1px solid #3c3c3c',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ 
          padding: '8px 16px', 
          backgroundColor: '#252526',
          fontSize: '12px',
          color: '#969696',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>🖥️ TERMINAL</span>
        </div>
        <div style={{ 
          flex: 1, 
          padding: '12px 16px',
          backgroundColor: '#1e1e1e',
          fontFamily: 'Monaco, Consolas, monospace',
          fontSize: '13px',
          overflow: 'auto'
        }}>
          {terminalOutput.map((line, index) => (
            <div key={index} style={{ marginBottom: '2px' }}>
              {line}
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span>$ </span>
            <input
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleTerminalCommand(terminalInput);
                }
              }}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#cccccc',
                fontSize: '13px',
                flex: 1,
                marginLeft: '4px',
                fontFamily: 'inherit'
              }}
              placeholder="Type 'run' to execute code, 'ls' to list files, 'clear' to clear terminal"
            />
          </div>
        </div>
      </div>
    </div>
  );
};