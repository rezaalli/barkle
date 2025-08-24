import { useState } from "react";
import { ArrowRight, Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileHeader } from "./MobileHeader";
import { ProgressBar } from "./ProgressBar";
import { StepIndicator } from "./StepIndicator";
import { FileUploadArea } from "./FileUploadArea";
import { PaymentMethodSelector } from "./PaymentMethodSelector";
import { VerificationModal } from "./VerificationModal";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

type PaymentMethod = "credit-card" | "apple-pay" | "google-pay";

export const OwnerVerification = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const handleBack = () => {
    navigate(-1);
  };

  const handleVerify = () => {
    // Validate required fields
    if (!idFile) {
      toast({
        title: "Missing ID Document",
        description: "Please upload a government-issued ID to continue.",
        variant: "destructive",
      });
      return;
    }

    if (!selfieFile) {
      toast({
        title: "Missing Selfie",
        description: "Please take a selfie to verify your identity.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedPaymentMethod) {
      toast({
        title: "Payment Method Required",
        description: "Please select a payment method for verification.",
        variant: "destructive",
      });
      return;
    }

    // Start verification process
    setShowVerificationModal(true);
  };

  const handleVerificationComplete = () => {
    setShowVerificationModal(false);
    toast({
      title: "Verification Successful! 🎉",
      description: "Your account has been verified. Welcome to Barkle!",
    });
    
    // Navigate to health verification
    navigate("/health-verification");
  };

  return (
    <div className="max-w-md mx-auto bg-card min-h-screen relative">
      <MobileHeader title="Owner Verification" onBack={handleBack} />
      
      <main className="pb-20">
        <ProgressBar currentStep={3} totalSteps={5} />
        
        <div className="px-5 py-4">
          <StepIndicator currentStep={3} />
          
          {/* Why we verify section */}
          <div className="bg-barkle-light rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <div className="text-secondary bg-card rounded-full p-2 mr-3">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-1">Why we verify owners</h3>
                <p className="text-sm text-muted-foreground">
                  To create a safe community for all pups, we verify owner identities and reduce fake profiles. 
                  Your information is securely stored and your address will be blurred.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            {/* ID Verification Section */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4">ID Verification</h3>
              
              <div className="mb-6">
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Upload a government-issued ID <span className="text-primary">*</span>
                </label>
                <p className="text-xs text-muted-foreground mb-3">
                  We'll blur your address for privacy. Accepted formats: driver's license, passport, state ID.
                </p>
                <FileUploadArea type="id" onFileSelect={setIdFile} />
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Take a quick selfie <span className="text-primary">*</span>
                </label>
                <p className="text-xs text-muted-foreground mb-3">
                  This helps us verify you match your ID. Your selfie won't be shown to other users.
                </p>
                <FileUploadArea type="selfie" onFileSelect={setSelfieFile} />
              </div>
            </div>

            {/* Payment Method Section */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4">Payment Method</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Adding a payment method helps us verify your identity and reduces fake accounts. 
                We'll only charge if you upgrade to premium features later.
              </p>
              
              <PaymentMethodSelector 
                selectedMethod={selectedPaymentMethod}
                onMethodChange={setSelectedPaymentMethod}
              />
            </div>
            
            {/* Security Note */}
            <div className="bg-accent rounded-lg p-4">
              <div className="flex items-start">
                <div className="text-secondary bg-card rounded-full p-2 mr-3">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Your data is secure</h3>
                  <p className="text-xs text-muted-foreground">
                    All information is encrypted and securely stored. We never share your personal details 
                    with other users or third parties.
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
        <Button onClick={handleVerify} className="bg-primary hover:bg-primary/90">
          Verify & Continue
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </div>

      <VerificationModal 
        isOpen={showVerificationModal}
        onComplete={handleVerificationComplete}
      />
    </div>
  );
};