import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Settings, ShieldCheck, Crown, Star, Check, Flag, FileText, MapPin, HelpCircle, Mail, LogOut, Camera, ChevronRight, X, CheckCircle, Clock, TriangleAlert } from "lucide-react";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import buddyAvatar from "@/assets/buddy-avatar.jpg";

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [safetyCheckins, setSafetyCheckins] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [checkinModalOpen, setCheckinModalOpen] = useState(false);

  const handleBack = () => {
    navigate(-1);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    switch(tab) {
      case 'discover':
        navigate('/discover');
        break;
      case 'matches':
        navigate('/matches');
        break;
      case 'playdates':
        navigate('/playdates');
        break;
      case 'profile':
        navigate('/profile');
        break;
    }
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
          <Card className="border-accent bg-gradient-to-r from-accent/10 to-primary/10">
            <CardHeader className="bg-gradient-warm text-white border-b border-accent">
              <CardTitle className="flex items-center">
                <Crown className="w-5 h-5 mr-2" />
                Barkle Premium
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 bg-card">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-foreground">Upgrade to Premium</h4>
                  <p className="text-sm text-muted-foreground">Unlock exclusive features for better matches</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-warm flex items-center justify-center">
                  <Star className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                {[
                  "Unlimited super likes",
                  "Advanced breed filters", 
                  "AI-powered pickup lines",
                  "Pet store & service discounts",
                  "Exclusive community events"
                ].map((feature, index) => (
                  <div key={index} className="flex items-center text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-secondary mr-2" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                <div className="flex items-center mb-2">
                  <Star className="w-4 h-4 text-green-600 mr-2" />
                  <span className="font-semibold text-green-800 text-sm">Partner Discounts</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-1"></div>
                    <span className="text-muted-foreground">20% off PetSmart</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-1"></div>
                    <span className="text-muted-foreground">15% off grooming</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                    <span className="text-muted-foreground">10% off vet visits</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-1"></div>
                    <span className="text-muted-foreground">Free delivery</span>
                  </div>
                </div>
              </div>
              
              <Button className="w-full bg-gradient-warm text-white font-semibold shadow-md hover:opacity-90">
                Upgrade Now - $9.99/month
              </Button>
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

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />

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