import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Crown, Zap, Gift, Calendar, ExternalLink, Copy, Check } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';
import { useThirdPartyOffers } from '@/hooks/useThirdPartyOffers';
import { toast } from 'sonner';

export const PremiumDashboard = () => {
  const { subscribed, subscription_end, boosts_remaining, useBoost } = usePremium();
  const { offers, redeemOffer } = useThirdPartyOffers();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyPromoCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success('Promo code copied to clipboard!');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      toast.error('Failed to copy promo code');
    }
  };

  const handleRedeemOffer = async (offerId: string, partnerUrl?: string) => {
    try {
      await redeemOffer(offerId);
      toast.success('Offer redeemed! Opening partner site...');
      if (partnerUrl) {
        window.open(partnerUrl, '_blank');
      }
    } catch (error) {
      toast.error('Failed to redeem offer');
    }
  };

  if (!subscribed) {
    return (
      <div className="text-center py-12">
        <Crown className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Premium Required</h2>
        <p className="text-muted-foreground mb-6">
          Upgrade to premium to access exclusive features and partner perks.
        </p>
      </div>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Premium Status */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="h-6 w-6 text-primary" />
              <CardTitle>Premium Active</CardTitle>
            </div>
            <Badge variant="default" className="bg-primary">
              Premium Member
            </Badge>
          </div>
          <CardDescription>
            Subscription expires: {formatDate(subscription_end)}
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="boosts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="boosts">Boosts</TabsTrigger>
          <TabsTrigger value="perks">Partner Perks</TabsTrigger>
        </TabsList>

        <TabsContent value="boosts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <CardTitle>Monthly Boosts</CardTitle>
              </div>
              <CardDescription>
                Boost your dog to the top of Discovery feeds for 30 minutes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{boosts_remaining || 0}</p>
                  <p className="text-sm text-muted-foreground">Boosts remaining this month</p>
                </div>
                <Button 
                  disabled={(boosts_remaining || 0) === 0}
                  onClick={() => toast.info('Select a dog from your profile to boost')}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Use Boost
                </Button>
              </div>
              
              {(boosts_remaining || 0) === 0 && (
                <p className="text-sm text-muted-foreground mt-4 p-3 bg-muted/50 rounded-lg">
                  <Calendar className="h-4 w-4 inline mr-2" />
                  Your boosts will reset on the 1st of next month
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="perks" className="space-y-4">
          <div className="grid gap-4">
            {offers.map((offer) => (
              <Card key={offer.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex">
                    {offer.image_url && (
                      <div className="w-24 h-24 flex-shrink-0">
                        <img 
                          src={offer.image_url} 
                          alt={offer.partner_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-sm">{offer.title}</h3>
                            <Badge variant="outline" className="text-xs">
                              {offer.category}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {offer.description}
                          </p>
                          <p className="text-sm font-medium text-primary">
                            {offer.discount_amount}
                          </p>
                          
                          {offer.promo_code && (
                            <div className="flex items-center gap-2 mt-2">
                              <code className="text-xs bg-muted px-2 py-1 rounded">
                                {offer.promo_code}
                              </code>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleCopyPromoCode(offer.promo_code!)}
                                className="h-6 px-2"
                              >
                                {copiedCode === offer.promo_code ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                          )}
                        </div>
                        
                        <Button
                          size="sm"
                          onClick={() => handleRedeemOffer(offer.id, offer.partner_url)}
                          className="flex-shrink-0"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Redeem
                        </Button>
                      </div>
                      
                      {offer.terms && (
                        <p className="text-xs text-muted-foreground mt-2 italic">
                          {offer.terms}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};