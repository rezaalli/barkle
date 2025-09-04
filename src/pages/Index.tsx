import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Camera, Shield, MessageCircle, Calendar, LogOut, Plus } from "lucide-react";
import { NotificationCenter } from "@/components/NotificationCenter";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useDogs } from "@/hooks/useDogs";
import { toast } from "sonner";
import { ProfileCreation } from "@/components/ProfileCreation";

const Index = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const { profile } = useProfile();
  const { dogs } = useDogs();
  const navigate = useNavigate();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error('Failed to sign out');
    } else {
      toast.success('Signed out successfully');
      navigate('/auth');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null; // This will redirect to auth page
  }

  // If user has no dogs, show profile creation
  if (dogs.length === 0) {
    return <ProfileCreation />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">Barkle</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">
              Welcome, {profile?.first_name}!
            </span>
            <NotificationCenter />
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Quick Actions */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Get started with finding your dog's perfect playmate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Link to="/discover">
                  <Button className="w-full h-auto p-6 flex-col gap-2" variant="outline">
                    <MapPin className="h-8 w-8" />
                    <span className="font-medium">Discover Dogs</span>
                    <span className="text-xs text-muted-foreground">Find nearby dogs</span>
                  </Button>
                </Link>
                
                <Link to="/matches">
                  <Button className="w-full h-auto p-6 flex-col gap-2" variant="outline">
                    <MessageCircle className="h-8 w-8" />
                    <span className="font-medium">Messages</span>
                    <span className="text-xs text-muted-foreground">Chat with matches</span>
                  </Button>
                </Link>
                
                <Link to="/playdates">
                  <Button className="w-full h-auto p-6 flex-col gap-2" variant="outline">
                    <Calendar className="h-8 w-8" />
                    <span className="font-medium">Playdates</span>
                    <span className="text-xs text-muted-foreground">Schedule meetups</span>
                  </Button>
                </Link>
                
                <Link to="/profile">
                  <Button className="w-full h-auto p-6 flex-col gap-2" variant="outline">
                    <Shield className="h-8 w-8" />
                    <span className="font-medium">Profile</span>
                    <span className="text-xs text-muted-foreground">Manage your dogs</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Your Dogs */}
          <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Your Dogs</CardTitle>
                <CardDescription>
                  Manage your dog profiles and photos
                </CardDescription>
              </div>
            <Link to="/dog-editor">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Dog
              </Button>
            </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dogs.map((dog) => (
                  <div key={dog.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                      <Camera className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">{dog.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {dog.breed} • {dog.age} years • {dog.size} size
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {dog.energy_level} energy
                        </Badge>
                        {dog.is_verified && (
                          <Badge variant="default" className="text-xs">
                            <Shield className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Account Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Profile Complete</span>
                <Badge variant={profile?.bio ? "default" : "secondary"}>
                  {profile?.bio ? "Yes" : "No"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Dogs Added</span>
                <Badge variant="default">{dogs.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Verified</span>
                <Badge variant={profile?.is_verified ? "default" : "secondary"}>
                  {profile?.is_verified ? "Yes" : "Pending"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Index;
