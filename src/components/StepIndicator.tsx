import { Heart, Camera, Check, User } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number;
}

const steps = [
  { icon: User, label: "Basics" },
  { icon: Heart, label: "Personality" },
  { icon: Camera, label: "Photos" },
  { icon: Check, label: "Review" },
];

export const StepIndicator = ({ currentStep }: StepIndicatorProps) => {
  return (
    <div className="flex justify-between mb-6">
      {steps.map((step, index) => {
        const StepIcon = step.icon;
        const isActive = index + 1 <= currentStep;
        
        return (
          <div key={step.label} className="text-center">
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto transition-colors ${
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <StepIcon className="w-4 h-4" />
            </div>
            <p className={`text-xs mt-1 font-semibold transition-colors ${
              isActive ? "text-primary" : "text-muted-foreground"
            }`}>
              {step.label}
            </p>
          </div>
        );
      })}
    </div>
  );
};