import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Dynamic loading functions for code execution
export async function loadTypeScriptCompiler() {
  try {
    // Try to load TypeScript from CDN
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/typescript@latest/lib/typescript.js';
    script.async = true;
    
    return new Promise((resolve, reject) => {
      script.onload = () => {
        if (window.ts) {
          resolve(window.ts);
        } else {
          reject(new Error('TypeScript failed to load'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load TypeScript'));
      document.head.appendChild(script);
    });
  } catch (error) {
    throw new Error(`Failed to load TypeScript compiler: ${error}`);
  }
}

export async function loadPyodideRuntime() {
  try {
    // Try to load Pyodide from CDN
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
    script.async = true;
    
    return new Promise((resolve, reject) => {
      script.onload = async () => {
        if (window.loadPyodide) {
          try {
            const pyodide = await window.loadPyodide();
            resolve(pyodide);
          } catch (error) {
            reject(new Error(`Failed to initialize Pyodide: ${error}`));
          }
        } else {
          reject(new Error('Pyodide failed to load'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load Pyodide'));
      document.head.appendChild(script);
    });
  } catch (error) {
    throw new Error(`Failed to load Pyodide runtime: ${error}`);
  }
}
