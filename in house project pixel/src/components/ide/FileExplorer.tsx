import { useState } from "react";
import { 
  Folder, 
  FolderOpen, 
  File, 
  Plus, 
  FolderPlus,
  MoreHorizontal,
  Edit2,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileItem } from "@/types/ide";
import { cn } from "@/lib/utils";

interface FileExplorerProps {
  files: FileItem[];
  onFileSelect: (file: FileItem) => void;
  onFileCreate: (name: string, type: 'file' | 'folder', parent?: string) => void;
  onFileDelete: (fileId: string) => void;
  onFileRename: (fileId: string, newName: string) => void;
  onFolderToggle: (folderId: string) => void;
  selectedFile?: string;
}

export const FileExplorer = ({
  files,
  onFileSelect,
  onFileCreate,
  onFileDelete,
  onFileRename,
  onFolderToggle,
  selectedFile
}: FileExplorerProps) => {
  const [newItemName, setNewItemName] = useState("");
  const [newItemType, setNewItemType] = useState<'file' | 'folder' | null>(null);
  const [newItemParent, setNewItemParent] = useState<string | undefined>();
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreateItem = () => {
    if (newItemName.trim() && newItemType) {
      onFileCreate(newItemName.trim(), newItemType, newItemParent);
      setNewItemName("");
      setNewItemType(null);
      setNewItemParent(undefined);
    }
  };

  const handleRename = (fileId: string) => {
    const trimmed = editName.trim();
    if (trimmed) {
      onFileRename(fileId, trimmed);
      setEditingFile(null);
      setEditName("");
    }
  };

  const startRename = (file: FileItem) => {
    setEditingFile(file.id);
    setEditName(file.name);
  };

  const FileTreeItem = ({ file, depth = 0 }: { file: FileItem; depth?: number }) => {
    const isSelected = selectedFile === file.id;
    const isEditing = editingFile === file.id;

    return (
      <div>
        <div
          className={cn(
            "flex items-center gap-1 py-1 px-2 hover:bg-white/5 cursor-pointer group",
            isSelected && "bg-white/10 text-terminal-foreground",
          )}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={(e) => {
            if (isEditing) return; // don't toggle/select while renaming
            if (file.type === 'folder') {
              onFolderToggle(file.id);
            } else {
              onFileSelect(file);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'F2') {
              e.preventDefault();
              startRename(file);
            }
          }}
          tabIndex={0}
        >
          {file.type === 'folder' ? (
            file.isOpen ? (
              <FolderOpen className="h-4 w-4 text-terminal-foreground" />
            ) : (
              <Folder className="h-4 w-4 text-terminal-foreground" />
            )
          ) : (
            <File className="h-4 w-4 text-terminal-foreground" />
          )}
          
          {isEditing ? (
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename(file.id);
                if (e.key === 'Escape') {
                  setEditingFile(null);
                  setEditName("");
                }
              }}
              onBlur={() => handleRename(file.id)}
              onClick={(e) => e.stopPropagation()}
              className="h-6 text-sm bg-transparent border-none p-0 focus:ring-0"
              autoFocus
            />
          ) : (
            <span
              className="text-sm text-terminal-foreground truncate flex-1"
              onDoubleClick={(e) => {
                e.stopPropagation();
                startRename(file);
              }}
            >
              {file.name}
            </span>
          )}

          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1">
            {file.type === 'folder' && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-white/5"
                  onClick={(e) => {
                    e.stopPropagation();
                    setNewItemType('file');
                    setNewItemParent(file.id);
                  }}
                >
                  <Plus className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-white/5"
                  onClick={(e) => {
                    e.stopPropagation();
                    setNewItemType('folder');
                    setNewItemParent(file.id);
                  }}
                >
                  <FolderPlus className="h-3 w-3" />
                </Button>
              </>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-white/5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => startRename(file)}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onFileDelete(file.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {file.type === 'folder' && file.isOpen && file.children && (
          <div>
            {file.children.map((child) => (
              <FileTreeItem key={child.id} file={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full bg-terminal border-r border-terminal-border flex flex-col">
      <div className="p-3 border-b border-terminal-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-terminal-foreground">Explorer</h3>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 hover:bg-white/5"
              onClick={() => setNewItemType('file')}
            >
              <Plus className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 hover:bg-white/5"
              onClick={() => setNewItemType('folder')}
            >
              <FolderPlus className="h-3 w-3" />
            </Button>
          </div>
        </div>
        
        {newItemType && (
          <div className="flex gap-2 mt-2">
            <Input
              placeholder={`New ${newItemType} name`}
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateItem();
                if (e.key === 'Escape') {
                  setNewItemName("");
                  setNewItemType(null);
                  setNewItemParent(undefined);
                }
              }}
              className="h-7 text-xs"
              autoFocus
            />
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-auto">
        {files.map((file) => (
          <FileTreeItem key={file.id} file={file} />
        ))}
      </div>
    </div>
  );
};