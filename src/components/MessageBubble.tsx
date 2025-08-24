import { formatDistanceToNow } from "date-fns";

interface MessageBubbleProps {
  content: string;
  isFromUser: boolean;
  timestamp: Date;
  senderPhoto?: string;
  showAvatar?: boolean;
}

export const MessageBubble = ({ 
  content, 
  isFromUser, 
  timestamp, 
  senderPhoto,
  showAvatar = true 
}: MessageBubbleProps) => {
  return (
    <div className={`flex items-end ${isFromUser ? 'justify-end' : ''}`}>
      {!isFromUser && showAvatar && (
        <div className="w-8 h-8 rounded-full overflow-hidden mr-2 flex-shrink-0">
          <img src={senderPhoto} alt="Sender profile" className="w-full h-full object-cover" />
        </div>
      )}
      
      <div 
        className={`p-3 rounded-lg shadow-sm max-w-[75%] ${
          isFromUser 
            ? 'bg-primary text-primary-foreground rounded-br-sm' 
            : 'bg-card text-foreground rounded-bl-sm'
        }`}
      >
        <p className="text-sm">{content}</p>
        <p className={`text-xs mt-1 opacity-70 ${isFromUser ? 'text-right' : ''}`}>
          {formatDistanceToNow(timestamp, { addSuffix: true })}
        </p>
      </div>
      
      {isFromUser && showAvatar && <div className="w-8 h-8 ml-2" />}
    </div>
  );
};