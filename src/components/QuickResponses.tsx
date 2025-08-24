import { Calendar, MapPin, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuickResponsesProps {
  onPlaydateProposal: () => void;
  onShareLocation: () => void;
  onSuggestTime: () => void;
  onSendTrick: () => void;
}

const quickResponses = [
  { 
    id: 'playdate', 
    label: "Let's set up a playdate!", 
    icon: Calendar,
    color: 'text-secondary'
  },
  { 
    id: 'location', 
    label: 'Share a dog park', 
    icon: MapPin,
    color: 'text-primary'
  },
  { 
    id: 'time', 
    label: 'Suggest a time', 
    icon: Clock,
    color: 'text-accent'
  },
  { 
    id: 'trick', 
    label: 'Send a trick', 
    icon: Heart,
    color: 'text-primary'
  },
];

export const QuickResponses = ({ 
  onPlaydateProposal, 
  onShareLocation, 
  onSuggestTime, 
  onSendTrick 
}: QuickResponsesProps) => {
  const handlers = {
    playdate: onPlaydateProposal,
    location: onShareLocation,
    time: onSuggestTime,
    trick: onSendTrick,
  };

  return (
    <div className="fixed bottom-[72px] left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-4 py-3">
      <h3 className="text-xs font-semibold text-muted-foreground mb-2">QUICK RESPONSES</h3>
      <div className="flex overflow-x-auto space-x-2 pb-2">
        {quickResponses.map((response) => {
          const Icon = response.icon;
          return (
            <Button
              key={response.id}
              variant="outline"
              size="sm"
              onClick={handlers[response.id as keyof typeof handlers]}
              className="whitespace-nowrap bg-barkle-light text-foreground border-border flex-shrink-0"
            >
              <Icon className={`w-4 h-4 mr-1 ${response.color}`} />
              {response.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
};