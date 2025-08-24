import { useState } from "react";
import { Image, Smile, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  onSendImage: () => void;
  disabled?: boolean;
}

export const MessageInput = ({ onSendMessage, onSendImage, disabled = false }: MessageInputProps) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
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
        onClick={onSendImage}
        className="rounded-full bg-barkle-light text-primary mr-2"
      >
        <Image className="w-4 h-4" />
      </Button>
      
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
        disabled={!message.trim() || disabled}
        className="rounded-full bg-primary hover:bg-primary/90 ml-2"
      >
        <Send className="w-4 h-4" />
      </Button>
    </div>
  );
};