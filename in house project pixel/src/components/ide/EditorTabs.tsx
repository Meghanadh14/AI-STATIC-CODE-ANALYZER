import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tab } from "@/types/ide";
import { cn } from "@/lib/utils";

interface EditorTabsProps {
  tabs: Tab[];
  activeTab: string | null;
  onTabSelect: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
}

export const EditorTabs = ({ tabs, activeTab, onTabSelect, onTabClose }: EditorTabsProps) => {
  if (tabs.length === 0) return null;

  return (
    <div className="flex bg-tab border-b border-tab-border overflow-x-auto">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={cn(
            "flex items-center gap-2 px-3 py-2 border-r border-tab-border cursor-pointer hover:bg-tab-active group min-w-0",
            tab.isActive && "bg-tab-active text-tab-active-foreground"
          )}
          onClick={() => onTabSelect(tab.id)}
        >
          <span className="text-sm truncate max-w-32">
            {tab.name}
            {tab.isDirty && <span className="text-primary">*</span>}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 hover:bg-destructive/20"
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(tab.id);
            }}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  );
};