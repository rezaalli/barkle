import { useState } from "react";
import { FileText, Check, Clock } from "lucide-react";

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  status: 'processing' | 'verified';
}

export const VaccinationUpload = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      id: '1',
      name: 'buddy_rabies_2024.pdf',
      size: '2.3 MB',
      status: 'verified'
    }
  ]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const newFile: UploadedFile = {
        id: Date.now().toString() + Math.random().toString(),
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        status: 'processing'
      };

      setUploadedFiles(prev => [...prev, newFile]);

      // Simulate processing
      setTimeout(() => {
        setUploadedFiles(prev => 
          prev.map(f => 
            f.id === newFile.id 
              ? { ...f, status: 'verified' }
              : f
          )
        );
      }, 2000);
    });
  };

  const handleUploadClick = () => {
    const input = document.getElementById('vaccination-upload') as HTMLInputElement;
    input?.click();
  };

  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold text-foreground mb-4">Upload Vaccination Records</h3>
      
      <div 
        className="border-2 border-dashed border-secondary bg-secondary/5 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/10 transition-colors mb-4"
        onClick={handleUploadClick}
      >
        <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mb-3">
          <FileText className="text-secondary text-2xl" />
        </div>
        <p className="font-medium text-secondary mb-1">Upload vaccination records</p>
        <p className="text-xs text-muted-foreground text-center">
          PDF, JPG, or PNG from your vet<br />
          (max 10MB per file)
        </p>
        <input 
          type="file" 
          className="hidden" 
          id="vaccination-upload"
          accept=".pdf,.jpg,.jpeg,.png" 
          multiple
          onChange={handleFileUpload}
        />
      </div>
      
      <div className="space-y-2">
        {uploadedFiles.map((file) => (
          <div 
            key={file.id}
            className={`flex items-center justify-between border rounded-lg p-3 ${
              file.status === 'verified' 
                ? 'bg-green-50 border-green-200' 
                : 'bg-blue-50 border-blue-200'
            }`}
          >
            <div className="flex items-center">
              <FileText className={`mr-3 ${
                file.name.toLowerCase().includes('.pdf') 
                  ? 'text-red-500' 
                  : 'text-blue-500'
              }`} />
              <div>
                <p className="text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">{file.size}</p>
              </div>
            </div>
            <div className="flex items-center">
              {file.status === 'verified' ? (
                <Check className="text-green-500" />
              ) : (
                <>
                  <Clock className="text-blue-500 mr-2" />
                  <span className="text-xs text-blue-600">Processing...</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};