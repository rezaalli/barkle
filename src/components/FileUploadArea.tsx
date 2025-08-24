import { Upload, IdCard, Camera } from "lucide-react";
import { useState } from "react";

interface FileUploadAreaProps {
  type: "id" | "selfie";
  onFileSelect?: (file: File) => void;
}

export const FileUploadArea = ({ type, onFileSelect }: FileUploadAreaProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onFileSelect?.(file);
    }
  };

  const handleClick = () => {
    const input = document.getElementById(`${type}-upload-input`) as HTMLInputElement;
    input?.click();
  };

  const isId = type === "id";

  return (
    <div 
      className="border-2 border-dashed border-primary bg-primary/5 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-primary/10 transition-colors"
      onClick={handleClick}
    >
      <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mb-3">
        {isId ? (
          <IdCard className="text-primary text-2xl" />
        ) : (
          <Camera className="text-primary text-2xl" />
        )}
      </div>
      <p className="font-medium text-primary mb-1">
        {selectedFile ? selectedFile.name : (isId ? "Tap to upload ID" : "Tap to take selfie")}
      </p>
      <p className="text-xs text-muted-foreground">
        {isId ? "JPG, PNG or PDF (max 10MB)" : "Or upload from your gallery"}
      </p>
      <input 
        type="file" 
        className="hidden" 
        id={`${type}-upload-input`}
        accept={isId ? "image/*,.pdf" : "image/*"}
        onChange={handleFileChange}
      />
    </div>
  );
};