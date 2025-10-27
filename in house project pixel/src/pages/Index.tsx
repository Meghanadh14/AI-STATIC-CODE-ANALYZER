import { IDELayout } from "@/components/ide/IDELayout";
import MinimalIDE from "@/components/ide/MinimalIDE";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Index = () => {
  return (
    <div className="h-screen flex flex-col">
      {/* Navigation Header */}
      <div className="h-16 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-6">
        <h1 className="text-xl font-bold text-sidebar-foreground">Pixel Workbench</h1>
        <div className="flex items-center gap-4">
          <Link to="/ide">
            <Button variant="default" size="sm">
              Open Full IDE
            </Button>
          </Link>
        </div>
      </div>
      
      {/* Minimal IDE Content */}
      <div className="flex-1">
        <MinimalIDE />
      </div>
    </div>
  );
};

export default Index;
