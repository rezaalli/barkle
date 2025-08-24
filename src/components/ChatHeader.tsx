import { ArrowLeft, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatHeaderProps {
  dogName: string;
  dogPhoto: string;
  isOnline: boolean;
  onBack: () => void;
  onMoreOptions: () => void;
}

export const ChatHeader = ({ dogName, dogPhoto, isOnline, onBack, onMoreOptions }: ChatHeaderProps) => {
  return (
    <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10">
      <Button variant="ghost" size="icon" onClick={onBack}>
        <ArrowLeft className="w-5 h-5" />
      </Button>
      
      <div className="flex items-center">
        <div className="w-10 h-10 rounded-full overflow-hidden mr-2">
          <img src={dogPhoto} alt={`${dogName} profile`} className="w-full h-full object-cover" />
        </div>
        <div className="text-center">
          <h1 className="text-lg font-bold text-foreground">{dogName}</h1>
          <div className="flex items-center justify-center">
            <span className={`w-2 h-2 rounded-full mr-1 ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
            <p className="text-xs text-muted-foreground">
              {isOnline ? 'Online now' : 'Last seen recently'}
            </p>
          </div>
        </div>
      </div>
      
      <Button variant="ghost" size="icon" onClick={onMoreOptions}>
        <MoreVertical className="w-5 h-5" />
      </Button>
    </header>
  );
};