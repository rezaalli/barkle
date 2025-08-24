import { Plus } from "lucide-react";
import dogPlaying from "@/assets/dog-playing.jpg";
import dogSleeping from "@/assets/dog-sleeping.jpg";
import { Button } from "@/components/ui/button";

export const PhotoGalleryPreview = () => {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-foreground mb-2">Photo Gallery</h3>
      <p className="text-xs text-muted-foreground mb-3">
        You'll be able to add up to 6 photos in the next step
      </p>
      
      <div className="grid grid-cols-3 gap-2">
        <div className="aspect-square rounded-lg overflow-hidden border border-border">
          <img 
            className="w-full h-full object-cover" 
            src={dogPlaying}
            alt="Dog playing"
          />
        </div>
        <div className="aspect-square rounded-lg overflow-hidden border border-border">
          <img 
            className="w-full h-full object-cover" 
            src={dogSleeping}
            alt="Dog sleeping"
          />
        </div>
        <div className="aspect-square rounded-lg border-2 border-dashed border-primary bg-primary/5 flex flex-col items-center justify-center p-2 cursor-pointer hover:bg-primary/10 transition-colors">
          <Plus className="text-primary text-xl mb-1" />
          <span className="text-xs text-center text-primary font-medium">
            Add Photos
          </span>
        </div>
      </div>
    </div>
  );
};