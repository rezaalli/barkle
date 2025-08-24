interface TypingIndicatorProps {
  senderPhoto: string;
  isVisible: boolean;
}

export const TypingIndicator = ({ senderPhoto, isVisible }: TypingIndicatorProps) => {
  if (!isVisible) return null;

  return (
    <div className="flex items-end">
      <div className="w-8 h-8 rounded-full overflow-hidden mr-2">
        <img src={senderPhoto} alt="Sender profile" className="w-full h-full object-cover" />
      </div>
      <div className="bg-muted px-4 py-3 rounded-lg shadow-sm rounded-bl-sm">
        <div className="flex space-x-1">
          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" />
          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
        </div>
      </div>
    </div>
  );
};