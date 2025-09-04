import { Camera } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import dogProfileMain from "@/assets/dog-profile-main.jpg";

interface ProfilePhotoUploadProps {
  onPhotoChange?: (file: File) => void;
}

export const ProfilePhotoUpload = ({ onPhotoChange }: ProfilePhotoUploadProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      
      if (onPhotoChange) {
        onPhotoChange(file);
      }
    }
  };

  return (
    <div className="mb-6">
      <div className="w-32 h-32 mx-auto relative">
        <div className="absolute inset-0 rounded-full overflow-hidden border-4 border-primary">
          <img 
            className="w-full h-full object-cover" 
            src={previewUrl || dogProfileMain}
            alt="Dog profile"
          />
        </div>
        <label className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center shadow-md cursor-pointer hover:bg-primary/90 transition-colors">
          <Camera className="w-4 h-4" />
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            onChange={handleFileChange}
          />
        </label>
      </div>
    </div>
  );
};