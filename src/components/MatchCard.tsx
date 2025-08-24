import { formatDistanceToNow, format } from "date-fns";
import { MapPin, Calendar, Star, MessageCircle, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Match } from "@/types/match";

interface MatchCardProps {
  match: Match;
  onMessage: (matchId: string) => void;
  onSchedulePlaydate: (matchId: string) => void;
  onViewPlaydate?: (matchId: string) => void;
}

export const MatchCard = ({ match, onMessage, onSchedulePlaydate, onViewPlaydate }: MatchCardProps) => {
  const { profile, matchedAt, status, playdateInfo, isSuperLike, isNewMatch, hasUnreadMessages } = match;

  const getTimeText = () => {
    if (match.lastMessageAt) {
      return formatDistanceToNow(match.lastMessageAt, { addSuffix: true });
    }
    return formatDistanceToNow(matchedAt, { addSuffix: true });
  };

  const getMessageButtonText = () => {
    switch (status) {
      case 'new':
        return 'Message';
      case 'chatting':
        return 'Continue Chat';
      default:
        return 'Message';
    }
  };

  const getSecondaryButton = () => {
    if (status === 'playdate_scheduled' && onViewPlaydate) {
      return (
        <Button
          size="sm"
          onClick={() => onViewPlaydate(match.id)}
          className="bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          <Eye className="w-4 h-4" />
        </Button>
      );
    }

    if (status === 'chatting') {
      return (
        <Button
          size="sm"
          onClick={() => onSchedulePlaydate(match.id)}
          className="bg-secondary hover:bg-secondary/90"
        >
          <Calendar className="w-4 h-4" />
        </Button>
      );
    }

    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => onSchedulePlaydate(match.id)}
      >
        <Calendar className="w-4 h-4" />
      </Button>
    );
  };

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-border mb-4 overflow-hidden">
      <div className="flex">
        <div className="w-24 h-24 relative">
          <img 
            src={profile.photo} 
            alt={`${profile.name}`} 
            className="w-full h-full object-cover" 
          />
          
          {/* Badge overlays */}
          {isNewMatch && (
            <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full font-medium">
              NEW
            </div>
          )}
          
          {isSuperLike && (
            <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
              <Star className="w-3 h-3" />
            </div>
          )}
          
          {/* Online status */}
          {profile.isOnline && (
            <div className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
          )}
          
          {status === 'playdate_scheduled' && (
            <div className="absolute bottom-1 right-1 w-3 h-3 bg-accent border-2 border-white rounded-full" />
          )}
        </div>
        
        <div className="flex-1 p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-lg font-bold text-foreground">{profile.name}</h3>
              <p className="text-sm text-muted-foreground">
                {profile.breed} • {profile.age} year{profile.age !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">{getTimeText()}</p>
              <div className="flex items-center mt-1">
                <MapPin className="w-3 h-3 text-muted-foreground mr-1" />
                <span className="text-xs text-muted-foreground">{profile.distance} mi</span>
              </div>
            </div>
          </div>
          
          {/* Bio */}
          <p className="text-sm text-muted-foreground mb-3">"{profile.bio}"</p>
          
          {/* Special status banners */}
          {status === 'playdate_scheduled' && playdateInfo && (
            <div className="bg-accent/20 border border-accent rounded-lg p-2 mb-3">
              <p className="text-xs text-accent-foreground font-medium">
                <Calendar className="w-3 h-3 inline mr-1" />
                Playdate scheduled for {format(playdateInfo.scheduledFor, 'EEEE h:mmaaa')}
              </p>
            </div>
          )}
          
          {isSuperLike && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-3">
              <p className="text-xs text-blue-700 font-medium">
                <Star className="w-3 h-3 inline mr-1" />
                You super liked each other!
              </p>
            </div>
          )}
          
          {/* Action buttons */}
          <div className="flex space-x-2">
            <Button
              onClick={() => onMessage(match.id)}
              className={`flex-1 text-sm ${
                status === 'new' 
                  ? 'bg-primary hover:bg-primary/90' 
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
              }`}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              {getMessageButtonText()}
              {hasUnreadMessages && (
                <span className="ml-1 w-2 h-2 bg-primary rounded-full" />
              )}
            </Button>
            
            {getSecondaryButton()}
          </div>
        </div>
      </div>
    </div>
  );
};