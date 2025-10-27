export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: FileItem[];
  parent?: string;
  language?: string;
  isOpen?: boolean;
}

export interface Tab {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  isDirty: boolean;
  isActive: boolean;
}

export interface Theme {
  name: string;
  label: string;
  monacoTheme: string;
  isDark: boolean;
}

export interface EditorSettings {
  fontSize: number;
  tabSize: number;
  insertSpaces: boolean;
  wordWrap: 'on' | 'off';
  minimapEnabled: boolean;
  lineNumbers: 'on' | 'off';
}

export interface Problem {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  line?: number;
  column?: number;
  source?: string;
  file?: string;
}

export interface Extension {
  id: string;
  name: string;
  description: string;
  version: string;
  publisher: string;
  icon?: string;
  installed: boolean;
  enabled: boolean;
}

export const defaultEditorSettings: EditorSettings = {
  fontSize: 14,
  tabSize: 2,
  insertSpaces: true,
  wordWrap: 'on',
  minimapEnabled: true,
  lineNumbers: 'on'
};

export const defaultExtensions: Extension[] = [
  {
    id: 'prettier',
    name: 'Prettier - Code formatter',
    description: 'Format your code with Prettier',
    version: '9.0.0',
    publisher: 'Prettier',
    installed: false,
    enabled: false
  },
  {
    id: 'eslint',
    name: 'ESLint',
    description: 'Find and fix problems in your JavaScript code',
    version: '8.0.0',
    publisher: 'Microsoft',
    installed: false,
    enabled: false
  },
  {
    id: 'python',
    name: 'Python',
    description: 'IntelliSense, linting, debugging, code formatting, refactoring',
    version: '2023.0.0',
    publisher: 'Microsoft',
    installed: true,
    enabled: true
  },
  {
    id: 'typescript',
    name: 'TypeScript and JavaScript Language Features',
    description: 'Provides rich language support for JavaScript and TypeScript',
    version: '5.0.0',
    publisher: 'Microsoft',
    installed: true,
    enabled: true
  }
];

export const loadEditorSettings = (): EditorSettings => {
  try {
    const raw = localStorage.getItem('editorSettings');
    if (!raw) return defaultEditorSettings;
    const parsed = JSON.parse(raw);
    return { ...defaultEditorSettings, ...parsed } as EditorSettings;
  } catch {
    return defaultEditorSettings;
  }
};

export const saveEditorSettings = (settings: EditorSettings) => {
  try {
    localStorage.setItem('editorSettings', JSON.stringify(settings));
  } catch {
    // ignore
  }
};

export const themes: Theme[] = [
  { name: 'vs-dark', label: 'Dark', monacoTheme: 'vs-dark', isDark: true },
  { name: 'vs-light', label: 'Light', monacoTheme: 'vs', isDark: false },
  { name: 'hc-black', label: 'High Contrast Dark', monacoTheme: 'hc-black', isDark: true },
  { name: 'hc-light', label: 'High Contrast Light', monacoTheme: 'hc-light', isDark: false },
];

export const getLanguageFromExtension = (filename: string): string => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js': return 'javascript';
    case 'ts': return 'typescript';
    case 'tsx': return 'typescript';
    case 'jsx': return 'javascript';
    case 'py': return 'python';
    case 'java': return 'java';
    case 'cpp': case 'cc': case 'cxx': return 'cpp';
    case 'c': return 'c';
    case 'cs': return 'csharp';
    case 'php': return 'php';
    case 'rb': return 'ruby';
    case 'go': return 'go';
    case 'rs': return 'rust';
    case 'html': return 'html';
    case 'css': return 'css';
    case 'scss': return 'scss';
    case 'less': return 'less';
    case 'json': return 'json';
    case 'xml': return 'xml';
    case 'yaml': case 'yml': return 'yaml';
    case 'md': return 'markdown';
    case 'sql': return 'sql';
    case 'sh': case 'bash': return 'shell';
    case 'dockerfile': return 'dockerfile';
    case 'gitignore': return 'gitignore';
    case 'txt': return 'plaintext';
    case 'log': return 'log';
    case 'ini': case 'cfg': return 'ini';
    case 'toml': return 'toml';
    case 'vue': return 'vue';
    case 'svelte': return 'svelte';
    case 'dart': return 'dart';
    case 'kt': return 'kotlin';
    case 'swift': return 'swift';
    case 'r': return 'r';
    case 'scala': return 'scala';
    case 'clj': return 'clojure';
    case 'hs': return 'haskell';
    case 'elm': return 'elm';
    case 'lua': return 'lua';
    case 'pl': return 'perl';
    case 'asm': return 'assembly';
    default: return 'plaintext';
  }
};

// Runtime interfaces
export interface PyodideRuntime {
  runPythonAsync: (code: string) => Promise<unknown>;
  loadPackage: (name: string) => Promise<void>;
  globals: {
    get: (name: string) => unknown;
    set: (name: string, value: unknown) => void;
  };
}

export interface TypeScriptCompiler {
  transpileModule: (input: string, options: {
    compilerOptions: {
      target: number;
      module: number;
    };
  }) => {
    outputText: string;
    diagnostics?: unknown[];
  };
  ScriptTarget: {
    ES2020: number;
  };
  ModuleKind: {
    ESNext: number;
  };
}

export const getFileExtensions = (): { [key: string]: string[] } => {
  return {
    'JavaScript': ['js', 'jsx'],
    'TypeScript': ['ts', 'tsx'],
    'Python': ['py'],
    'Java': ['java'],
    'C++': ['cpp', 'cc', 'cxx'],
    'C': ['c'],
    'C#': ['cs'],
    'PHP': ['php'],
    'Ruby': ['rb'],
    'Go': ['go'],
    'Rust': ['rs'],
    'HTML': ['html', 'htm'],
    'CSS': ['css'],
    'SCSS': ['scss'],
    'JSON': ['json'],
    'XML': ['xml'],
    'YAML': ['yaml', 'yml'],
    'Markdown': ['md'],
    'SQL': ['sql'],
    'Shell': ['sh', 'bash'],
    'Text': ['txt'],
    'Log': ['log']
  };
};
