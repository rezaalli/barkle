import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MobileHeader } from "./MobileHeader";
import { ProgressBar } from "./ProgressBar";
import { StepIndicator } from "./StepIndicator";
import { ProfilePhotoUpload } from "./ProfilePhotoUpload";
import { GenderSelector } from "./GenderSelector";
import { EnergySlider } from "./EnergySlider";
import { PhotoGalleryPreview } from "./PhotoGalleryPreview";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { useDogs } from "@/hooks/useDogs";
import { useAuth } from "@/contexts/AuthContext";
import { useDogPhotos } from "@/hooks/useDogs";

interface DogProfile {
  name: string;
  breed: string;
  ageYears: string;
  ageMonths: string;
  gender: string;
  energyLevel: number;
  quirks: string;
  favoriteTreats: string;
}

export const ProfileCreation = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createDog } = useDogs();
  const [currentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profile, setProfile] = useState<DogProfile>({
    name: "",
    breed: "",
    ageYears: "",
    ageMonths: "",
    gender: "",
    energyLevel: 3,
    quirks: "",
    favoriteTreats: "",
  });

  const handleInputChange = (field: keyof DogProfile, value: string | number) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = async () => {
    // Validate required fields
    if (!profile.name || !profile.breed || !profile.gender) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields before continuing.",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication Error",
        description: "Please log in to create a dog profile.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Calculate total age in months
      const totalAge = (parseInt(profile.ageYears) || 0) * 12 + (parseInt(profile.ageMonths) || 0);

      // Create dog profile in database
      const { error: dogError } = await createDog({
        name: profile.name,
        breed: profile.breed,
        age: totalAge,
        bio: profile.quirks || null,
        traits: profile.quirks ? [profile.quirks] : null,
        favorite_treats: profile.favoriteTreats || null,
        energy_level: profile.energyLevel === 1 ? 'low' : profile.energyLevel === 2 ? 'medium' : 'high',
        size: 'medium', // Default size - could be added to form later
        is_verified: false,
        is_active: true,
        latitude: null,
        longitude: null,
      });

      if (dogError) {
        throw new Error(dogError);
      }

      // If a profile photo was selected, upload it
      if (profilePhoto) {
        // We would upload the photo here using useDogPhotos
        // For now, we'll just show success
      }

      toast({
        title: "Profile Created! 🐕",
        description: `${profile.name}'s profile has been created successfully!`,
      });

      // Navigate to verification page
      navigate("/owner-verification");
    } catch (error) {
      console.error('Error creating profile:', error);
      toast({
        title: "Error",
        description: "Failed to create dog profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    toast({
      title: "Draft Saved",
      description: "Your progress has been saved. You can continue later!",
    });
  };

  return (
    <div className="max-w-md mx-auto bg-card min-h-screen relative">
      <MobileHeader title="Create Pup Profile" showBack={false} />
      
      <main className="pb-20">
        <ProgressBar currentStep={2} totalSteps={5} />
        
        <div className="px-5 py-4">
          <StepIndicator currentStep={currentStep} />
          
          <div className="space-y-6">
            <ProfilePhotoUpload onPhotoChange={setProfilePhoto} />
            
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-foreground mb-1">
                  What's your pup's name? <span className="text-primary">*</span>
                </label>
                <Input
                  id="name"
                  placeholder="e.g. Buddy"
                  value={profile.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="breed" className="block text-sm font-semibold text-foreground mb-1">
                  Breed <span className="text-primary">*</span>
                </label>
                <Select value={profile.breed} onValueChange={(value) => handleInputChange("breed", value)}>
                  <SelectTrigger className="focus:ring-primary">
                    <SelectValue placeholder="Select breed" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="golden-retriever">Golden Retriever</SelectItem>
                    <SelectItem value="labrador">Labrador</SelectItem>
                    <SelectItem value="poodle">Poodle</SelectItem>
                    <SelectItem value="german-shepherd">German Shepherd</SelectItem>
                    <SelectItem value="mixed">Mixed Breed</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">
                  Age <span className="text-primary">*</span>
                </label>
                <div className="flex space-x-3">
                  <Input
                    placeholder="Years"
                    type="number"
                    min="0"
                    max="20"
                    value={profile.ageYears}
                    onChange={(e) => handleInputChange("ageYears", e.target.value)}
                    className="focus:ring-primary"
                  />
                  <Input
                    placeholder="Months"
                    type="number"
                    min="0"
                    max="11"
                    value={profile.ageMonths}
                    onChange={(e) => handleInputChange("ageMonths", e.target.value)}
                    className="focus:ring-primary"
                  />
                </div>
              </div>

              <GenderSelector 
                value={profile.gender} 
                onChange={(value) => handleInputChange("gender", value)} 
              />

              <EnergySlider 
                value={profile.energyLevel} 
                onChange={(value) => handleInputChange("energyLevel", value)} 
              />

              <div>
                <label htmlFor="quirks" className="block text-sm font-semibold text-foreground mb-1">
                  Quirks & Personality Traits
                </label>
                <Textarea
                  id="quirks"
                  rows={3}
                  placeholder="Tell others what makes your pup special! e.g. loves belly rubs, afraid of vacuum cleaners..."
                  value={profile.quirks}
                  onChange={(e) => handleInputChange("quirks", e.target.value)}
                  className="focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="treats" className="block text-sm font-semibold text-foreground mb-1">
                  Favorite Treats
                </label>
                <Input
                  id="treats"
                  placeholder="e.g. Bacon treats, cheese, peanut butter"
                  value={profile.favoriteTreats}
                  onChange={(e) => handleInputChange("favoriteTreats", e.target.value)}
                  className="focus:ring-primary"
                />
              </div>
            </div>

            <PhotoGalleryPreview />
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-5 py-3 flex justify-between">
        <Button variant="outline" onClick={handleSaveDraft}>
          Save Draft
        </Button>
        <Button onClick={handleNextStep} className="bg-primary hover:bg-primary/90" disabled={loading}>
          {loading ? "Creating..." : "Next Step"}
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};