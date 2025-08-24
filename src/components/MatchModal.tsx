import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DogProfile } from "@/types/dog";
import buddyAvatar from "@/assets/buddy-avatar.jpg";

interface MatchModalProps {
  isOpen: boolean;
  matchedDog: DogProfile | null;
  userDog?: string;
  onSendMessage: () => void;
  onKeepSwiping: () => void;
}

export const MatchModal = ({ 
  isOpen, 
  matchedDog, 
  userDog = buddyAvatar,
  onSendMessage,
  onKeepSwiping 
}: MatchModalProps) => {
  if (!isOpen || !matchedDog) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center">
      <div className="bg-card rounded-2xl w-[90%] max-w-sm p-6 text-center animate-scale-in">
        <div className="relative mb-4">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              {/* User's dog */}
              <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-primary absolute -left-10">
                <img src={userDog} alt="Your dog" className="w-full h-full object-cover" />
              </div>
              
              {/* Matched dog */}
              <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-primary absolute -right-10">
                <img 
                  src={matchedDog.photos[0]} 
                  alt={`${matchedDog.name}`} 
                  className="w-full h-full object-cover" 
                />
              </div>
              
              {/* Heart icon in center */}
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center z-10 relative mx-auto">
                <Heart className="text-primary-foreground text-xl fill-current" />
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-foreground mb-2">It's a Match!</h2>
          <p className="text-muted-foreground mb-6">
            You and {matchedDog.name} have liked each other!
          </p>
          
          <div className="space-y-3">
            <Button 
              onClick={onSendMessage}
              className="w-full bg-primary hover:bg-primary/90"
            >
              Send a Message
            </Button>
            <Button 
              variant="outline" 
              onClick={onKeepSwiping}
              className="w-full"
            >
              Keep Swiping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};