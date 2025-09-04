import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChatHeader } from "./ChatHeader";
import { SafetyBanner } from "./SafetyBanner";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { QuickResponses } from "./QuickResponses";
import { MessageInput } from "./MessageInput";
import { PlaydateModal, PlaydateProposal } from "./PlaydateModal";
import { LocationsModal } from "./LocationsModal";
import { useAuth } from "@/contexts/AuthContext";
import { useMessages } from "@/hooks/useMessages";
import { useMatchesWithProfiles } from "@/hooks/useMatchesWithProfiles";
import { useDogs } from "@/hooks/useDogs";
import { usePlaydates } from "@/hooks/usePlaydates";
import { toast } from "sonner";

export const ChatConversation = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { dogs: userDogs } = useDogs();
  const { matches } = useMatchesWithProfiles();
  const { messages, loading: messagesLoading, sendMessage } = useMessages(matchId);
  const { createPlaydate } = usePlaydates();
  const [showTyping, setShowTyping] = useState(false);
  const [showPlaydateModal, setShowPlaydateModal] = useState(false);
  const [showLocationsModal, setShowLocationsModal] = useState(false);

  // Find the current match
  const currentMatch = matches.find(m => m.id === matchId);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Redirect if match not found
  useEffect(() => {
    if (!messagesLoading && matchId && !currentMatch) {
      toast.error('Match not found');
      navigate('/matches');
    }
  }, [matchId, currentMatch, messagesLoading, navigate]);

  const handleSendMessage = async (content: string) => {
    if (!matchId || !userDogs[0]) {
      toast.error('Unable to send message');
      return;
    }

    const { error } = await sendMessage(
      matchId,
      userDogs[0].id,
      content,
      'text'
    );

    if (error) {
      toast.error('Failed to send message: ' + error);
    }
  };

  const handlePlaydateProposal = async (proposal: PlaydateProposal) => {
    if (!matchId || !userDogs[0]) {
      toast.error('Unable to create playdate');
      return;
    }

    const scheduledDate = new Date(proposal.date);
    scheduledDate.setHours(parseInt(proposal.time.split(':')[0]), parseInt(proposal.time.split(':')[1]));

    const { error } = await createPlaydate(
      matchId,
      userDogs[0].id,
      scheduledDate.toISOString(),
      proposal.location,
      undefined, // latitude - we'll add this later
      undefined, // longitude - we'll add this later
      proposal.notes || ''
    );

    if (error) {
      toast.error('Failed to create playdate: ' + error);
    } else {
      toast.success("Playdate Proposed! 🐕", {
        description: `Your playdate invitation has been sent to ${currentMatch?.matched_dog.name}!`
      });
      setShowPlaydateModal(false);
    }
  };

  const handleShareLocation = (location: any) => {
    const locationMessage = `Check out this great spot: ${location.name} - ${location.distance}. It has ${location.features.toLowerCase()}!`;
    handleSendMessage(locationMessage);
    setShowLocationsModal(false);
  };

  const handleSuggestTime = () => {
    const timeMessage = "How about this Saturday at 2 PM? Perfect time for some outdoor fun!";
    handleSendMessage(timeMessage);
  };

  const handleSendTrick = () => {
    const trickMessage = `🐕 *${userDogs[0]?.name || 'Buddy'} does a little spin and sits pretty* 🐾 Your turn!`;
    handleSendMessage(trickMessage);
  };

  const handleSendImage = () => {
    toast.info("Photo sharing coming soon!", {
      description: "You'll be able to share photos of your pup soon."
    });
  };

  if (!user) {
    return null;
  }

  if (messagesLoading || !currentMatch) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const matchedDog = currentMatch.matched_dog;

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      <ChatHeader
        dogName={matchedDog.name}
        dogPhoto={matchedDog.photos[0]?.photo_url}
        isOnline={false} // We'll implement this later
        onBack={() => navigate("/matches")}
        onMoreOptions={() => {}}
      />

      <main className="pb-40 bg-muted/30">
        <SafetyBanner
          matchDate={new Date(currentMatch.created_at).toLocaleDateString('en-US', { 
            month: 'long', 
            day: 'numeric' 
          })}
          dogName={matchedDog.name}
          onViewProfile={() => {}}
        />

        <div className="px-4 py-2 space-y-4">
          {/* Date divider */}
          <div className="flex items-center justify-center my-4">
            <div className="h-px bg-border flex-grow" />
            <span className="px-3 text-xs text-muted-foreground">
              {messages.length > 0 
                ? new Date(messages[0].created_at).toLocaleDateString('en-US', { 
                    weekday: 'long',
                    month: 'long', 
                    day: 'numeric' 
                  })
                : 'Today'
              }
            </span>
            <div className="h-px bg-border flex-grow" />
          </div>

          {/* Messages */}
          {messages.map((message, index) => {
            const isFromUser = userDogs.some(dog => dog.id === message.sender_dog_id);
            const showAvatar = !isFromUser && (index === 0 || messages[index - 1]?.sender_dog_id !== message.sender_dog_id);
            
            return (
              <MessageBubble
                key={message.id}
                content={message.content || ''}
                isFromUser={isFromUser}
                timestamp={new Date(message.created_at)}
                senderPhoto={matchedDog.photos[0]?.photo_url}
                showAvatar={showAvatar}
                messageType={message.message_type}
                imageUrl={message.image_url}
              />
            );
          })}

          {/* Typing indicator */}
          <TypingIndicator
            senderPhoto={matchedDog.photos[0]?.photo_url}
            isVisible={showTyping}
          />
        </div>
      </main>

      <QuickResponses
        onPlaydateProposal={() => setShowPlaydateModal(true)}
        onShareLocation={() => setShowLocationsModal(true)}
        onSuggestTime={handleSuggestTime}
        onSendTrick={handleSendTrick}
      />

      <MessageInput
        onSendMessage={handleSendMessage}
        onSendImage={handleSendImage}
      />

      <PlaydateModal
        isOpen={showPlaydateModal}
        onClose={() => setShowPlaydateModal(false)}
        onSendProposal={handlePlaydateProposal}
      />

      <LocationsModal
        isOpen={showLocationsModal}
        onClose={() => setShowLocationsModal(false)}
        onShareLocation={handleShareLocation}
      />
    </div>
  );
};