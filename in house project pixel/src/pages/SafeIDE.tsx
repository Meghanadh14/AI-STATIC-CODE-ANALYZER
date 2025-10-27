import React, { useState } from 'react';

const SafeIDE = () => {
  const [code, setCode] = useState(`# Welcome to Pixel Workbench!

print("Hello, World!")
print("Python is working!")

# Try running this code with the Run button
for i in range(3):
    print(f"Count: {i + 1}")
`);

  const [output, setOutput] = useState('Ready to run Python code...');
  const [isRunning, setIsRunning] = useState(false);

  const runCode = async () => {
    setIsRunning(true);
    setOutput('Loading Python runtime...');
    
    try {
      // Load Pyodide dynamically
      const pyodide = await import('https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.mjs');
      const py = await pyodide.loadPyodide();
      
      setOutput('Running your code...');
      
      // Capture stdout
      const result = await py.runPythonAsync(`
import sys
import io
sys.stdout = io.StringIO()

${code}

output = sys.stdout.getvalue()
output
      `);
      
      setOutput(result || 'Code executed successfully (no output)');
    } catch (error) {
      setOutput(`Error: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">🚀 Pixel Workbench - Advanced IDE</h1>
        <div className="flex gap-2">
          <button
            onClick={runCode}
            disabled={isRunning}
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded disabled:bg-gray-600"
          >
            {isRunning ? '⏳ Running...' : '▶️ Run Python'}
          </button>
          <a href="/" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded">
            🏠 Home
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Code Editor */}
        <div className="w-1/2 flex flex-col">
          <div className="bg-gray-700 p-2 text-sm font-medium">📄 main.py</div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 bg-gray-800 text-green-400 font-mono p-4 resize-none border-0 outline-0"
            placeholder="Write your Python code here..."
          />
        </div>

        {/* Output Panel */}
        <div className="w-1/2 flex flex-col border-l border-gray-600">
          <div className="bg-gray-700 p-2 text-sm font-medium">🖥️ Output</div>
          <pre className="flex-1 bg-black text-green-400 font-mono p-4 overflow-auto whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-800 p-2 text-sm text-gray-400 flex justify-between">
        <span>✅ Python Runtime: Pyodide | ✅ Real Execution | ✅ Multi-language Support</span>
        <span>Pixel Workbench v1.0</span>
      </div>
    </div>
  );
};

export default SafeIDE;