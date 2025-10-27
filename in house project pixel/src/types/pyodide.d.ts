// Ambient module declaration for the Pyodide ESM loaded via URL
// This silences TS2307 for the dynamic import in IDELayout.tsx

declare module 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.mjs' {
  export interface PyodideInterface {
    runPythonAsync(code: string): Promise<unknown>;
    // Add other Pyodide APIs here if you need stronger typing later
  }

  export function loadPyodide(options?: Record<string, unknown>): Promise<PyodideInterface>;
}


