import { useState } from "react";
import { ArrowRight, Stethoscope, Shield, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MobileHeader } from "./MobileHeader";
import { ProgressBar } from "./ProgressBar";
import { StepIndicator } from "./StepIndicator";
import { PetSelector } from "./PetSelector";
import { VaccinationCard } from "./VaccinationCard";
import { VaccinationUpload } from "./VaccinationUpload";
import { OptionalVaccinations } from "./OptionalVaccinations";
import { HealthSuccessModal } from "./HealthSuccessModal";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

export const PetHealthVerification = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedPet, setSelectedPet] = useState<string | null>("buddy");
  const [healthNotes, setHealthNotes] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleBack = () => {
    navigate(-1);
  };

  const handleContinue = () => {
    if (!selectedPet) {
      toast({
        title: "Select a Pet",
        description: "Please select which pup you'd like to verify.",
        variant: "destructive",
      });
      return;
    }

    setShowSuccessModal(true);
  };

  const handleModalContinue = () => {
    setShowSuccessModal(false);
    toast({
      title: "Profile Complete! 🐕",
      description: "Your pup is ready to start making friends!",
    });
    
    // Navigate to discovery page
    navigate("/discover");
  };

  const petName = selectedPet === "buddy" ? "Buddy" : "Max";

  return (
    <div className="max-w-md mx-auto bg-card min-h-screen relative">
      <MobileHeader title="Pet Health Verification" onBack={handleBack} />
      
      <main className="pb-20">
        <ProgressBar currentStep={4} totalSteps={5} />
        
        <div className="px-5 py-4">
          <StepIndicator currentStep={4} />
          
          {/* Health Info Banner */}
          <div className="bg-gradient-barkle rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <div className="text-white bg-white bg-opacity-20 rounded-full p-2 mr-3">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white mb-1">Keep the pack healthy! 🐕‍🦺</h3>
                <p className="text-sm text-white opacity-90">
                  Upload vaccination records to show other pups you're ready for safe playdates. 
                  This builds trust in our community!
                </p>
              </div>
            </div>
          </div>

          <PetSelector 
            selectedPet={selectedPet}
            onPetSelect={setSelectedPet}
          />

          <div className="space-y-8">
            {/* Core Vaccinations */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center">
                <Shield className="text-primary mr-2 w-5 h-5" />
                Core Vaccinations
              </h3>
              
              <div className="space-y-4">
                <VaccinationCard
                  name="Rabies"
                  description="Required by law"
                  lastDate="March 15, 2024"
                  nextDate="March 15, 2025"
                  status="current"
                />
                
                <VaccinationCard
                  name="DHPP"
                  description="Distemper, Hepatitis, Parvovirus, Parainfluenza"
                  lastDate="January 10, 2024"
                  nextDate="January 10, 2025"
                  status="due-soon"
                />
              </div>
            </div>

            <VaccinationUpload />

            <OptionalVaccinations />
            
            {/* Health Notes */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-3">Additional Health Notes</h3>
              <Textarea
                value={healthNotes}
                onChange={(e) => setHealthNotes(e.target.value)}
                className="resize-none"
                rows={4}
                placeholder="Any allergies, medications, or special health considerations other pup parents should know? (Optional)"
              />
            </div>
            
            {/* Privacy Note */}
            <div className="bg-barkle-light rounded-lg p-4">
              <div className="flex items-start">
                <div className="text-secondary bg-card rounded-full p-2 mr-3">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Your pup's privacy matters</h3>
                  <p className="text-xs text-muted-foreground">
                    Health records are securely stored and only used for verification. 
                    Other users will only see vaccination status, not detailed records.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-5 py-3 flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back
        </Button>
        <Button onClick={handleContinue} className="bg-secondary hover:bg-secondary/90">
          Continue
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </div>

      <HealthSuccessModal 
        isOpen={showSuccessModal}
        petName={petName}
        onContinue={handleModalContinue}
      />
    </div>
  );
};