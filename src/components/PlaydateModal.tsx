import { useState } from "react";
import { X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface PlaydateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendProposal: (proposal: PlaydateProposal) => void;
}

export interface PlaydateProposal {
  location: string;
  date: string;
  time: string;
  note: string;
  safetyAgreed: boolean;
}

const locations = [
  { value: 'central-park', label: 'Central Park Dog Run' },
  { value: 'riverside', label: 'Riverside Dog Park' },
  { value: 'pet-cafe', label: 'Woofs & Wags Pet Café' },
  { value: 'beach', label: 'Doggy Beach' },
  { value: 'custom', label: 'Add custom location...' },
];

export const PlaydateModal = ({ isOpen, onClose, onSendProposal }: PlaydateModalProps) => {
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [safetyAgreed, setSafetyAgreed] = useState(false);

  const handleSubmit = () => {
    if (location && date && time && safetyAgreed) {
      onSendProposal({
        location,
        date,
        time,
        note,
        safetyAgreed,
      });
      onClose();
      // Reset form
      setLocation('');
      setDate('');
      setTime('');
      setNote('');
      setSafetyAgreed(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card rounded-xl w-[90%] max-w-md p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-foreground">Propose a Playdate</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1">
              Location
            </label>
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger>
                <SelectValue placeholder="Select a dog-friendly location" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc) => (
                  <SelectItem key={loc.value} value={loc.value}>
                    {loc.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1">
              Date & Time
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1">
              Add a note (optional)
            </label>
            <Textarea
              rows={2}
              placeholder="Any special instructions or things to bring?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          
          <div className="flex items-start space-x-2">
            <Checkbox
              id="safety-check"
              checked={safetyAgreed}
              onCheckedChange={(checked) => setSafetyAgreed(checked as boolean)}
            />
            <label htmlFor="safety-check" className="text-xs text-muted-foreground leading-relaxed">
              I understand this is a public meetup. Barkle recommends meeting in visible areas and bringing a friend for your first playdate.
            </label>
          </div>
          
          <div className="flex space-x-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!location || !date || !time || !safetyAgreed}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              Send Proposal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};