
import { DownloadCloud } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";

interface NavBarProps {
  onExport?: (format: "markdown") => void;
  exportDisabled?: boolean;
}

const NavBar = ({ onExport, exportDisabled = true }: NavBarProps) => {
  return (
    <nav className="border-b border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-md flex items-center justify-center">
            <span className="text-white font-bold">N3</span>
          </div>
          <span className="font-bold text-xl text-slate-800 dark:text-white">Network3</span>
        </div>
        
        <div className="flex items-center gap-3">
          <ThemeToggle />
          
          {onExport && (
            <Button 
              variant="outline" 
              className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-700 dark:hover:bg-emerald-950"
              disabled={exportDisabled}
              onClick={() => onExport("markdown")}
            >
              <DownloadCloud className="mr-2 h-4 w-4" />
              Export as Markdown
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
