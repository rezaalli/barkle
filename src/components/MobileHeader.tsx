import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MobileHeaderProps {
  title: string;
  onBack?: () => void;
  showBack?: boolean;
}

export const MobileHeader = ({ title, onBack, showBack = true }: MobileHeaderProps) => {
  return (
    <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10 safe-area-top">
      {showBack ? (
        <Button variant="ghost" size="icon" onClick={onBack} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </Button>
      ) : (
        <div className="w-8" />
      )}
      <h1 className="text-xl font-bold text-foreground">{title}</h1>
      <div className="w-8" />
    </header>
  );
};