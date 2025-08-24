import { Shield, Check } from "lucide-react";
import { useState, useEffect } from "react";

interface VerificationModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

export const VerificationModal = ({ isOpen, onComplete }: VerificationModalProps) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState("Analyzing documents...");

  useEffect(() => {
    if (isOpen) {
      const steps = [
        "Analyzing documents...",
        "Verifying identity...",
        "Checking payment method...",
        "Securing your profile...",
        "Almost done!"
      ];
      
      let currentStep = 0;
      let currentProgress = 0;
      
      const interval = setInterval(() => {
        currentProgress += 20;
        setProgress(currentProgress);
        
        if (currentStep < steps.length - 1) {
          setStep(steps[currentStep]);
          currentStep++;
        }
        
        if (currentProgress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete();
          }, 500);
        }
      }, 600);
      
      return () => clearInterval(interval);
    }
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card rounded-2xl w-11/12 max-w-sm px-6 py-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 relative">
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            {progress >= 100 ? (
              <Check className="text-primary text-2xl" />
            ) : (
              <Shield className="text-primary text-2xl" />
            )}
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-foreground mb-2">
          {progress >= 100 ? "Verification Complete!" : "Verifying Your Identity"}
        </h3>
        
        <p className="text-muted-foreground mb-6">
          {progress >= 100 
            ? "Welcome to the Barkle community!" 
            : "This usually takes less than a minute. Please don't close the app."
          }
        </p>
        
        <div className="w-full bg-muted rounded-full h-2 mb-4">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <p className="text-sm text-muted-foreground">{step}</p>
      </div>
    </div>
  );
};