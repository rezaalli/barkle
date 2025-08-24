import { Shield, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SafetyBannerProps {
  matchDate: string;
  dogName: string;
  onViewProfile: () => void;
}

export const SafetyBanner = ({ matchDate, dogName, onViewProfile }: SafetyBannerProps) => {
  return (
    <>
      {/* Match Banner */}
      <div className="bg-primary/10 p-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div className="ml-3">
            <h2 className="text-sm font-bold text-foreground">It's a match!</h2>
            <p className="text-xs text-muted-foreground">You and {dogName} matched on {matchDate}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onViewProfile} className="text-primary font-semibold">
          View Profile
        </Button>
      </div>
      
      {/* Safety Tip */}
      <div className="mx-4 my-3 p-3 bg-barkle-light rounded-lg border border-secondary/30">
        <div className="flex items-start">
          <Shield className="text-secondary mt-0.5 mr-2 w-4 h-4" />
          <div>
            <p className="text-xs text-foreground font-medium">Safety Tip</p>
            <p className="text-xs text-muted-foreground">
              We recommend meeting in public dog-friendly places for your first playdate.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};