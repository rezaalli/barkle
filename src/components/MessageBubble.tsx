import { formatDistanceToNow } from "date-fns";

interface MessageBubbleProps {
  content: string;
  isFromUser: boolean;
  timestamp: Date;
  senderPhoto?: string;
  showAvatar?: boolean;
  messageType?: 'text' | 'image' | 'location' | 'playdate';
  imageUrl?: string;
}

export const MessageBubble = ({ 
  content, 
  isFromUser, 
  timestamp, 
  senderPhoto,
  showAvatar = true,
  messageType = 'text',
  imageUrl
}: MessageBubbleProps) => {
  const renderContent = () => {
    switch (messageType) {
      case 'image':
        return (
          <div className="space-y-2">
            {imageUrl && (
              <img 
                src={imageUrl} 
                alt="Shared image" 
                className="rounded-lg max-w-full h-auto"
              />
            )}
            {content && <p className="text-sm">{content}</p>}
          </div>
        );
      case 'location':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-primary rounded-full"></div>
              <span className="text-sm font-medium">Shared a location</span>
            </div>
            {content && <p className="text-sm">{content}</p>}
          </div>
        );
      case 'playdate':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg">🗓️</span>
              <span className="text-sm font-medium">Playdate invitation</span>
            </div>
            {content && <p className="text-sm">{content}</p>}
          </div>
        );
      default:
        return <p className="text-sm">{content}</p>;
    }
  };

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
        {renderContent()}
        <p className={`text-xs mt-1 opacity-70 ${isFromUser ? 'text-right' : ''}`}>
          {formatDistanceToNow(timestamp, { addSuffix: true })}
        </p>
      </div>
      
      {isFromUser && showAvatar && <div className="w-8 h-8 ml-2" />}
    </div>
  );
};