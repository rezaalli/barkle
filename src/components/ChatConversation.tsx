import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChatHeader } from "./ChatHeader";
import { SafetyBanner } from "./SafetyBanner";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { QuickResponses } from "./QuickResponses";
import { MessageInput } from "./MessageInput";
import { PlaydateModal, PlaydateProposal } from "./PlaydateModal";
import { LocationsModal } from "./LocationsModal";
import { useToast } from "@/hooks/use-toast";
import maxProfile from "@/assets/max-profile.jpg";
import { Message } from "@/types/message";

const mockMessages: Message[] = [
  {
    id: '1',
    senderId: 'max-001',
    receiverId: 'buddy-001',
    content: "Woof! I'm Max! So excited we matched! My human says I need more doggy friends who can keep up with my energy!",
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    isRead: true,
    type: 'text'
  },
  {
    id: '2',
    senderId: 'buddy-001',
    receiverId: 'max-001',
    content: "Hey Max! Buddy here! I love making new friends. I'm always up for a good game of fetch or tug-of-war!",
    timestamp: new Date(Date.now() - 1000 * 60 * 10), // 10 minutes ago
    isRead: true,
    type: 'text'
  },
  {
    id: '3',
    senderId: 'max-001',
    receiverId: 'buddy-001',
    content: "That sounds pawsome! Would you like to meet up for a playdate sometime this week? My human knows some great dog parks!",
    timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
    isRead: true,
    type: 'text'
  }
];

export const ChatConversation = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [showTyping, setShowTyping] = useState(true);
  const [showPlaydateModal, setShowPlaydateModal] = useState(false);
  const [showLocationsModal, setShowLocationsModal] = useState(false);

  // Simulate typing indicator
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTyping(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'buddy-001',
      receiverId: 'max-001',
      content,
      timestamp: new Date(),
      isRead: false,
      type: 'text'
    };

    setMessages(prev => [...prev, newMessage]);
    
    toast({
      title: "Message sent!",
      description: "Your message has been delivered to Max.",
    });

    // Simulate a response
    setTimeout(() => {
      const responses = [
        "That sounds great! When works best for you?",
        "I'd love that! My human is free this weekend.",
        "Pawsome! I can't wait to meet you!"
      ];
      
      const response: Message = {
        id: (Date.now() + 1).toString(),
        senderId: 'max-001',
        receiverId: 'buddy-001',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date(),
        isRead: false,
        type: 'text'
      };
      
      setMessages(prev => [...prev, response]);
    }, 2000);
  };

  const handlePlaydateProposal = (proposal: PlaydateProposal) => {
    toast({
      title: "Playdate Proposed! 🐕",
      description: "Your playdate invitation has been sent to Max!",
    });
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
    const trickMessage = "🐕 *Buddy does a little spin and sits pretty* 🐾 Your turn!";
    handleSendMessage(trickMessage);
  };

  const handleSendImage = () => {
    toast({
      title: "Photo sharing coming soon!",
      description: "You'll be able to share photos of your pup soon.",
    });
  };

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      <ChatHeader
        dogName="Max"
        dogPhoto={maxProfile}
        isOnline={true}
        onBack={() => navigate("/discover")}
        onMoreOptions={() => {}}
      />

      <main className="pb-40 bg-muted/30">
        <SafetyBanner
          matchDate="July 12"
          dogName="Max"
          onViewProfile={() => {}}
        />

        <div className="px-4 py-2 space-y-4">
          {/* Date divider */}
          <div className="flex items-center justify-center my-4">
            <div className="h-px bg-border flex-grow" />
            <span className="px-3 text-xs text-muted-foreground">Today</span>
            <div className="h-px bg-border flex-grow" />
          </div>

          {/* Messages */}
          {messages.map((message, index) => {
            const isFromUser = message.senderId === 'buddy-001';
            const showAvatar = !isFromUser && (index === 0 || messages[index - 1]?.senderId !== message.senderId);
            
            return (
              <MessageBubble
                key={message.id}
                content={message.content}
                isFromUser={isFromUser}
                timestamp={message.timestamp}
                senderPhoto={maxProfile}
                showAvatar={showAvatar}
              />
            );
          })}

          {/* Typing indicator */}
          <TypingIndicator
            senderPhoto={maxProfile}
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