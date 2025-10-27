import { useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { Tab, EditorSettings } from "@/types/ide";
import type { editor } from "monaco-editor";

interface CodeEditorProps {
  activeTab: Tab | null;
  onContentChange: (tabId: string, content: string) => void;
  theme: string;
  settings?: EditorSettings;
}

export const CodeEditor = ({ activeTab, onContentChange, theme, settings }: CodeEditorProps) => {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  useEffect(() => {
    if (editorRef.current && activeTab) {
      editorRef.current.focus();
    }
  }, [activeTab]);

  const handleEditorChange = (value: string | undefined) => {
    if (activeTab && value !== undefined) {
      onContentChange(activeTab.id, value);
    }
  };

  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
    
    editor.updateOptions({
      fontSize: settings?.fontSize ?? 14,
      fontFamily: "'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
      lineNumbers: settings?.lineNumbers ?? 'on',
      minimap: { enabled: settings?.minimapEnabled ?? true },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: settings?.tabSize ?? 2,
      insertSpaces: settings?.insertSpaces ?? true,
      wordWrap: settings?.wordWrap ?? 'on',
      bracketPairColorization: { enabled: true },
      guides: {
        indentation: true,
        bracketPairs: true
      },
      
    });
  };

  // expose helper to reveal a location
  const revealLineColumn = (line?: number, column?: number) => {
    if (!editorRef.current || !line) return;
    const pos = { lineNumber: Math.max(1, line), column: Math.max(1, column || 1) };
    editorRef.current.revealPositionInCenter(pos, 1);
    editorRef.current.setPosition(pos);
    editorRef.current.focus();
  };

  useEffect(() => {
    if (!editorRef.current) return;
    editorRef.current.updateOptions({
      fontSize: settings?.fontSize ?? 14,
      lineNumbers: settings?.lineNumbers ?? 'on',
      minimap: { enabled: settings?.minimapEnabled ?? true },
      tabSize: settings?.tabSize ?? 2,
      insertSpaces: settings?.insertSpaces ?? true,
      wordWrap: settings?.wordWrap ?? 'on'
    });
  }, [settings]);

  if (!activeTab) {
    return (
      <div className="flex-1 flex items-center justify-center bg-editor text-editor-foreground">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Welcome to Code Editor</h2>
          <p className="text-muted-foreground">Open a file to start editing</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-editor">
      <Editor
        height="100%"
        defaultLanguage={activeTab.language}
        language={activeTab.language}
        defaultValue={activeTab.content || ''}
        value={activeTab.content || ''}
        theme={theme}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          automaticLayout: true,
          fontSize: settings?.fontSize ?? 14,
          fontFamily: "'Fira Code', 'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
          lineNumbers: settings?.lineNumbers ?? 'on',
          minimap: { enabled: settings?.minimapEnabled ?? true },
          scrollBeyondLastLine: false,
          tabSize: settings?.tabSize ?? 2,
          insertSpaces: settings?.insertSpaces ?? true,
          wordWrap: settings?.wordWrap ?? 'on',
          bracketPairColorization: { enabled: true },
          guides: {
            indentation: true,
            bracketPairs: true
          }
        }}
      />
    </div>
  );
};