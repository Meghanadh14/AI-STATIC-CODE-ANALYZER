// Global type declarations for dynamically loaded libraries

declare global {
  interface Window {
    ts: {
      transpileModule: (code: string, options: { compilerOptions: { target: unknown; module: unknown } }) => { outputText: string };
      ScriptTarget: { ES2020: unknown };
      ModuleKind: { ESNext: unknown };
    };
    loadPyodide: () => Promise<{
      runPythonAsync: (code: string) => Promise<unknown>;
    }>;
  }
}

export {}; 

// Module declaration for Pyodide ESM loaded via CDN
declare module 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.mjs' {
  export function loadPyodide(): Promise<{
    runPythonAsync: (code: string) => Promise<unknown>;
  }>;
}
