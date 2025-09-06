import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Crown, Zap, Shield, Eye, Filter, Gift } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
}

export const PaywallModal = ({ isOpen, onClose, feature }: PaywallModalProps) => {
  const { createCheckout } = usePremium();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    try {
      setLoading(true);
      await createCheckout();
    } catch (error) {
      console.error('Error creating checkout:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <Filter className="h-5 w-5" />,
      title: "Advanced Filters",
      description: "Filter by breed, age, size, temperament & vaccination status"
    },
    {
      icon: <Eye className="h-5 w-5" />,
      title: "See Who Liked You",
      description: "Browse dogs that have already shown interest in your pup"
    },
    {
      icon: <Shield className="h-5 w-5" />,
      title: "Verified Badges",
      description: "Display verified vaccine & owner status prominently"
    },
    {
      icon: <Zap className="h-5 w-5" />,
      title: "Priority Visibility",
      description: "Your dog appears higher in Discovery feeds"
    },
    {
      icon: <Crown className="h-5 w-5" />,
      title: "1 Free Boost/Month",
      description: "Boost your dog to the top of Discovery for 30 minutes"
    },
    {
      icon: <Gift className="h-5 w-5" />,
      title: "Exclusive Partner Perks",
      description: "Discounts on pet insurance, food, grooming & vet care"
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
            <Crown className="h-8 w-8 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold">
            Upgrade to Premium
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {feature && (
            <div className="p-4 bg-muted/50 rounded-lg border-l-4 border-primary">
              <p className="text-sm text-muted-foreground">
                <strong>{feature}</strong> is a premium feature
              </p>
            </div>
          )}

          <Card className="border-primary/20">
            <CardHeader className="text-center pb-2">
              <div className="flex items-center justify-center gap-2 mb-2">
                <CardTitle className="text-3xl font-bold">$9.99</CardTitle>
                <Badge variant="secondary" className="text-xs">
                  /month
                </Badge>
              </div>
              <CardDescription>
                Everything you need for the perfect match
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="text-primary mt-0.5">
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button 
              onClick={handleUpgrade} 
              className="w-full h-12 text-base font-semibold"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Creating checkout...
                </div>
              ) : (
                <>
                  <Crown className="h-4 w-4 mr-2" />
                  Start Premium Trial
                </>
              )}
            </Button>
            
            <Button variant="ghost" onClick={onClose} className="w-full">
              Maybe later
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Cancel anytime. No commitments.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};