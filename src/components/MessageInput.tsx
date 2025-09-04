import { useState } from "react";
import { Image, Smile, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface MessageInputProps {
  onSendMessage: (message: string, imageUrl?: string) => void;
  onSendImage: () => void;
  disabled?: boolean;
}

export const MessageInput = ({ onSendMessage, onSendImage, disabled = false }: MessageInputProps) => {
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('message-media')
        .upload(fileName, file);

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('message-media')
        .getPublicUrl(fileName);

      // Send image message
      onSendMessage('', publicUrl);
      
      toast.success('Image sent successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleImageClick = () => {
    const input = document.getElementById('image-upload') as HTMLInputElement;
    input?.click();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-4 py-3 flex items-center">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleImageClick}
        disabled={uploading}
        className="rounded-full bg-barkle-light text-primary mr-2"
      >
        <Image className="w-4 h-4" />
      </Button>
      
      <input 
        id="image-upload"
        type="file" 
        accept="image/*" 
        className="hidden" 
        onChange={handleImageUpload}
      />
      
      <div className="flex-1 relative">
        <Input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={disabled}
          className="bg-muted border-0 rounded-full pr-10 focus-visible:ring-primary"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 transform -translate-y-1/2 text-primary h-8 w-8"
        >
          <Smile className="w-4 h-4" />
        </Button>
      </div>
      
      <Button
        size="icon"
        onClick={handleSend}
        disabled={!message.trim() || disabled || uploading}
        className="rounded-full bg-primary hover:bg-primary/90 ml-2"
      >
        <Send className="w-4 h-4" />
      </Button>
    </div>
  );
};