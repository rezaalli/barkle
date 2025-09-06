import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Settings, ShieldCheck, Crown, Star, Check, Flag, FileText, MapPin, HelpCircle, Mail, LogOut, Camera, ChevronRight, X, CheckCircle, Clock, TriangleAlert, Zap, Plus, Gift, Calendar, ExternalLink, Copy } from "lucide-react";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BoostModal } from "@/components/premium/BoostModal";
import { usePremium } from "@/hooks/usePremium";
import { useDogs } from "@/hooks/useDogs";
import { useThirdPartyOffers } from "@/hooks/useThirdPartyOffers";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import buddyAvatar from "@/assets/buddy-avatar.jpg";
import dogProfileMain from "@/assets/dog-profile-main.jpg";

export default function Profile() {
  const navigate = useNavigate();
  const { isPremium, boosts_remaining, subscribed, subscription_end } = usePremium();
  const { dogs } = useDogs();
  const { offers, redeemOffer } = useThirdPartyOffers();
  const [safetyCheckins, setSafetyCheckins] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [checkinModalOpen, setCheckinModalOpen] = useState(false);
  const [selectedDog, setSelectedDog] = useState<any>(null);
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleBack = () => {
    navigate(-1);
  };

  const handleBoostDog = (dog: any) => {
    setSelectedDog(dog);
    setShowBoostModal(true);
  };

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

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const MenuButton = ({ icon: Icon, title, subtitle, badge, onClick, variant = "default" }: {
    icon: any;
    title: string;
    subtitle?: string;
    badge?: string;
    onClick?: () => void;
    variant?: "default" | "danger";
  }) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-card hover:bg-muted/50 border-b border-border last:border-b-0 transition-colors"
    >
      <div className="flex items-center">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
          variant === "danger" ? "bg-red-100" : "bg-primary/10"
        }`}>
          <Icon className={`w-4 h-4 ${
            variant === "danger" ? "text-red-500" : "text-primary"
          }`} />
        </div>
        <div className="text-left">
          <span className={`font-medium ${variant === "danger" ? "text-red-500" : "text-foreground"}`}>
            {title}
          </span>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center">
        {badge && (
          <span className="text-xs bg-accent/20 text-accent rounded-full px-2 py-0.5 mr-2">
            {badge}
          </span>
        )}
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
      </div>
    </button>
  );

  const ToggleButton = ({ icon: Icon, title, checked, onToggle }: {
    icon: any;
    title: string;
    checked: boolean;
    onToggle: (checked: boolean) => void;
  }) => (
    <div className="w-full flex items-center justify-between p-4 bg-card border-b border-border last:border-b-0">
      <div className="flex items-center">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <span className="font-medium text-foreground">{title}</span>
      </div>
      <Switch checked={checked} onCheckedChange={onToggle} />
    </div>
  );

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      <MobileHeader 
        title="Profile" 
        onBack={handleBack} 
        showBack={true}
      />

      <main className="pb-20">
        {/* Profile Header */}
        <div className="bg-gradient-barkle p-6 text-white">
          <div className="flex items-center mb-4">
            <Avatar className="w-20 h-20 border-4 border-white mr-4">
              <AvatarImage src={buddyAvatar} alt="Profile" />
              <AvatarFallback>SB</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-bold">Sarah & Buddy</h2>
              <p className="text-white/90">Golden Retriever • 3 years old</p>
              <div className="flex items-center mt-2">
                <ShieldCheck className="w-4 h-4 text-accent mr-1" />
                <span className="text-sm">Verified Owner</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Menu */}
        <div className="px-5 py-4 space-y-4">
          {/* Account Section */}
          <Card>
            <CardHeader className="bg-barkle-light border-b border-border pb-3">
              <CardTitle className="text-barkle-dark">Account</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <MenuButton 
                icon={Camera} 
                title="Edit Profile"
                onClick={() => {/* Handle edit profile */}}
              />
              <MenuButton 
                icon={Settings} 
                title="Buddy's Profile"
                onClick={() => {/* Handle pet profile */}}
              />
            </CardContent>
          </Card>

          {/* Premium Section */}
          <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
            <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-white border-b">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Crown className="w-5 h-5 mr-2" />
                  {isPremium ? 'Barkle Premium' : 'Upgrade to Premium'}
                </div>
                {isPremium && (
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    Active
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 bg-card">
              {isPremium ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-foreground">Premium Active</h4>
                      <p className="text-sm text-muted-foreground">
                        Expires: {formatDate(subscription_end)}
                      </p>
                    </div>
                  </div>

                  {/* Premium Tabs */}
                  <Tabs defaultValue="boosts" className="space-y-4">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="boosts" className="flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        <span className="hidden sm:inline">Boosts</span>
                      </TabsTrigger>
                      <TabsTrigger value="perks" className="flex items-center gap-1">
                        <Gift className="h-3 w-3" />
                        <span className="hidden sm:inline">Perks</span>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="boosts">
                      {/* Monthly Boosts */}
                      <div className="bg-muted/50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-primary" />
                            <span className="font-medium">Monthly Boosts</span>
                          </div>
                          <Badge variant="outline">
                            {boosts_remaining || 0} left
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">
                          Boost your dogs to appear first in Discovery for 30 minutes
                        </p>
                        
                        {/* Dogs List with Boost Actions */}
                        <div className="space-y-2">
                          {dogs.slice(0, 2).map((dog, index) => (
                            <div key={dog.id} className="flex items-center justify-between p-2 bg-background rounded border">
                              <div className="flex items-center gap-3">
                                <img 
                                  src={Array.isArray(dog.photos) && dog.photos.length > 0 
                                    ? (typeof dog.photos[0] === 'string' ? dog.photos[0] : dog.photos[0]?.photo_url) 
                                    : dogProfileMain} 
                                  alt={dog.name}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                                <div>
                                  <p className="font-medium text-sm">{dog.name}</p>
                                  <p className="text-xs text-muted-foreground">{dog.breed}</p>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleBoostDog(dog)}
                                disabled={(boosts_remaining || 0) === 0}
                                className="h-8 px-3"
                              >
                                <Zap className="h-3 w-3 mr-1" />
                                Boost
                              </Button>
                            </div>
                          ))}
                          {dogs.length > 2 && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="w-full text-xs"
                            >
                              <Plus className="h-3 w-3 mr-1" />
                              View all dogs
                            </Button>
                          )}
                        </div>
                        
                        {(boosts_remaining || 0) === 0 && (
                          <p className="text-sm text-muted-foreground mt-4 p-3 bg-muted/50 rounded-lg">
                            <Calendar className="h-4 w-4 inline mr-2" />
                            Your boosts will reset on the 1st of next month
                          </p>
                        )}
                      </div>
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
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-foreground">Upgrade to Premium</h4>
                      <p className="text-sm text-muted-foreground">Unlock exclusive features for better matches</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center">
                      <Star className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    {[
                      "Advanced filters & compatibility",
                      "See who liked you", 
                      "1 free boost per month",
                      "Verified badges & priority",
                      "Exclusive partner discounts"
                    ].map((feature, index) => (
                      <div key={index} className="flex items-center text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-primary mr-2" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-primary/80 text-white font-semibold"
                    onClick={() => {
                      // TODO: Implement premium upgrade flow
                      toast.info('Premium upgrade coming soon!');
                    }}
                  >
                    Upgrade Now - $9.99/month
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Safety & Privacy Section */}
          <Card>
            <CardHeader className="bg-barkle-light border-b border-border pb-3">
              <CardTitle className="text-barkle-dark flex items-center">
                <ShieldCheck className="w-5 h-5 text-primary mr-2" />
                Safety & Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
                <DialogTrigger asChild>
                  <button className="w-full flex items-center justify-between p-4 bg-card hover:bg-muted/50 border-b border-border transition-colors">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center mr-3">
                        <Flag className="w-4 h-4 text-red-500" />
                      </div>
                      <span className="font-medium text-foreground">Report & Block</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Report a User</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">Please select a reason for reporting this user:</p>
                    <div className="space-y-2">
                      {[
                        "Inappropriate behavior",
                        "Fake profile", 
                        "Harmful to dogs",
                        "Spam or scam",
                        "Other"
                      ].map((reason, index) => (
                        <label key={index} className="flex items-center p-3 bg-card border border-border rounded-lg cursor-pointer hover:bg-muted/50">
                          <input type="radio" name="report-reason" className="mr-3" />
                          <span>{reason}</span>
                        </label>
                      ))}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Additional details (optional)</label>
                      <textarea 
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring" 
                        rows={3} 
                        placeholder="Please provide any additional information..."
                      />
                    </div>
                    <Button className="w-full" onClick={() => setReportModalOpen(false)}>
                      Submit Report
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <MenuButton 
                icon={FileText} 
                title="Doggy Passport"
                subtitle="Vaccination records"
                badge="Incomplete"
                onClick={() => {/* Handle passport */}}
              />
              
              <ToggleButton 
                icon={MapPin}
                title="Safety Check-ins"
                checked={safetyCheckins}
                onToggle={setSafetyCheckins}
              />
              
              <MenuButton 
                icon={MapPin} 
                title="Safe Meetup Spots"
                onClick={() => {/* Handle safe spots */}}
              />
            </CardContent>
          </Card>

          {/* Support Section */}
          <Card>
            <CardHeader className="bg-barkle-light border-b border-border pb-3">
              <CardTitle className="text-barkle-dark">Support</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <MenuButton 
                icon={HelpCircle} 
                title="Help Center"
                onClick={() => {/* Handle help */}}
              />
              <MenuButton 
                icon={Mail} 
                title="Contact Us"
                onClick={() => {/* Handle contact */}}
              />
              <MenuButton 
                icon={LogOut} 
                title="Sign Out"
                variant="danger"
                onClick={() => {/* Handle sign out */}}
              />
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNavigation />

      {/* Boost Modal */}
      {selectedDog && (
        <BoostModal 
          isOpen={showBoostModal}
          onClose={() => setShowBoostModal(false)}
        dog={{
          id: selectedDog.id,
          name: selectedDog.name,
          photos: Array.isArray(selectedDog.photos) && selectedDog.photos.length > 0 
            ? selectedDog.photos.map(p => typeof p === 'string' ? p : p?.photo_url || dogProfileMain)
            : [dogProfileMain]
        }}
        />
      )}

      {/* Safety Check-in Modal */}
      <Dialog open={checkinModalOpen} onOpenChange={setCheckinModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Safety Check-in</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3">
                <Check className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h4 className="font-medium text-green-800">Meeting with Max</h4>
                <p className="text-xs text-green-700">Scheduled for today at 3:00 PM</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Button className="w-full bg-secondary text-secondary-foreground font-semibold">
                <CheckCircle className="w-4 h-4 mr-2" />
                I've Arrived Safely
              </Button>
              
              <Button variant="outline" className="w-full border-secondary text-secondary font-semibold">
                <Clock className="w-4 h-4 mr-2" />
                Remind Me Later
              </Button>
              
              <Button variant="outline" className="w-full border-red-500 text-red-500 font-semibold">
                <TriangleAlert className="w-4 h-4 mr-2" />
                I Need Help
              </Button>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Your emergency contact will be notified if you don't check in within 30 minutes of your scheduled meetup.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}