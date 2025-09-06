import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, Crown, Clock, Target, TrendingUp, X } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';
import { toast } from 'sonner';

interface BoostModalProps {
  isOpen: boolean;
  onClose: () => void;
  dog: {
    id: string;
    name: string;
    photos: string[];
  };
}

export const BoostModal = ({ isOpen, onClose, dog }: BoostModalProps) => {
  const { boosts_remaining, useBoost } = usePremium();
  const [isLoading, setIsLoading] = useState(false);

  const handleBoost = async () => {
    try {
      setIsLoading(true);
      await useBoost(dog.id);
      
      toast.success(`🚀 ${dog.name} Boosted!`, {
        description: "Your pup will appear at the top of Discovery for 30 minutes!"
      });
      
      onClose();
    } catch (error) {
      toast.error('Failed to boost your dog');
      console.error('Boost error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
            <Zap className="h-8 w-8 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold">
            Boost {dog.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-center">
            <img 
              src={dog.photos[0]} 
              alt={dog.name}
              className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-primary/20"
            />
            <div className="flex items-center justify-center gap-2 mb-2">
              <Badge variant="secondary" className="text-sm">
                <Crown className="h-3 w-3 mr-1" />
                {boosts_remaining || 0} boosts remaining
              </Badge>
            </div>
          </div>

          <Card className="border-primary/20">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg flex items-center justify-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                30-Minute Boost
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Target className="h-5 w-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Priority Visibility</p>
                    <p className="text-xs text-muted-foreground">Appears first in Discovery</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">3x More Visibility</p>
                    <p className="text-xs text-muted-foreground">Seen by significantly more users</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">30 Minutes Active</p>
                    <p className="text-xs text-muted-foreground">Perfect for peak discovery times</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {(boosts_remaining || 0) > 0 ? (
            <div className="space-y-3">
              <Button 
                onClick={handleBoost} 
                className="w-full h-12 text-base font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Boosting {dog.name}...
                  </div>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Boost {dog.name} Now
                  </>
                )}
              </Button>
              
              <Button variant="ghost" onClick={onClose} className="w-full">
                Maybe later
              </Button>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium">No boosts remaining</p>
                <p className="text-xs text-muted-foreground">Your boosts will reset next month</p>
              </div>
              
              <Button variant="ghost" onClick={onClose} className="w-full">
                <X className="h-4 w-4 mr-2" />
                Close
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};