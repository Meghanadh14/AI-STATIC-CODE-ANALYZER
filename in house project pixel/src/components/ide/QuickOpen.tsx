import { useEffect, useMemo, useState } from "react";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandEmpty } from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FileItem } from "@/types/ide";

interface QuickOpenProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files: FileItem[];
  onSelectFile: (file: FileItem, loc?: { line?: number; column?: number }) => void;
  recent?: string[]; // file ids
}

const flattenFiles = (items: FileItem[]): FileItem[] => {
  const out: FileItem[] = [];
  const walk = (arr: FileItem[]) => {
    for (const it of arr) {
      out.push(it);
      if (it.children) walk(it.children);
    }
  };
  walk(items);
  return out.filter(f => f.type === 'file');
};

export const QuickOpen = ({ open, onOpenChange, files, onSelectFile, recent = [] }: QuickOpenProps) => {
  const [query, setQuery] = useState("");
  const allFiles = useMemo(() => flattenFiles(files), [files]);

  const scored = useMemo(() => {
    const q = query.trim().toLowerCase();
    const score = (name: string) => {
      if (!q) return 0;
      const n = name.toLowerCase();
      if (n.includes(q)) return q.length * 10;
      // simple fuzzy: sequential chars
      let i = 0, s = 0;
      for (const ch of n) {
        if (ch === q[i]) { i++; s += 2; if (i === q.length) break; }
      }
      return s;
    };
    const withScores = allFiles.map(f => ({ f, s: score(f.name) }));
    withScores.sort((a, b) => b.s - a.s || a.f.name.localeCompare(b.f.name));
    const selected = q ? withScores.filter(x => x.s > 0).map(x => x.f) : allFiles;
    // put recent first when no query
    if (!q && recent.length) {
      const map = new Map(selected.map(f => [f.id, f] as const));
      const recentFiles = recent.map(id => map.get(id)).filter(Boolean) as FileItem[];
      const rest = selected.filter(f => !recent.includes(f.id));
      return [...recentFiles, ...rest];
    }
    return selected;
  }, [allFiles, query, recent]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden sm:max-w-lg">
        <Command>
          <CommandInput value={query} onValueChange={setQuery} placeholder="Type a file name..." />
          <CommandList>
            <CommandEmpty>No files found.</CommandEmpty>
            <CommandGroup heading={query ? "Results" : "Recent & Files"}>
              {scored.slice(0, 200).map((file) => (
                <CommandItem key={file.id} value={file.name} onSelect={(val) => {
                  // parse :line(:col) if user typed it
                  const match = /:(\d+)(?::(\d+))?$/.exec(query);
                  const loc = match ? { line: Number(match[1]), column: match[2] ? Number(match[2]) : undefined } : undefined;
                  onSelectFile(file, loc);
                }}>
                  {file.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default QuickOpen;


