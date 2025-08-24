import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HealthSuccessModalProps {
  isOpen: boolean;
  petName: string;
  onContinue: () => void;
}

export const HealthSuccessModal = ({ isOpen, petName, onContinue }: HealthSuccessModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card rounded-2xl w-11/12 max-w-sm px-6 py-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
          <Check className="text-green-600 text-3xl" />
        </div>
        
        <h3 className="text-xl font-bold text-foreground mb-2">
          Health Records Verified! 🎉
        </h3>
        
        <p className="text-muted-foreground mb-6">
          {petName} is all set for safe playdates with verified pups in your area.
        </p>
        
        <Button 
          onClick={onContinue}
          className="w-full bg-secondary hover:bg-secondary/90"
        >
          Start Swiping!
        </Button>
      </div>
    </div>
  );
};