import { useState } from "react";
import { ArrowLeft, Calendar, Plus, MessageCircle, Navigation, MoreHorizontal, Users, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useNavigate } from "react-router-dom";

interface PlaydateCard {
  id: string;
  date: string;
  time: string;
  status: "confirmed" | "pending" | "past";
  dogs: {
    name: string;
    breed: string;
    image: string;
  }[];
  location: {
    name: string;
    distance: string;
    activity: string;
  };
  isToday?: boolean;
  isGroup?: boolean;
}

const mockPlaydates: PlaydateCard[] = [
  {
    id: "1",
    date: "Today",
    time: "3:00 PM",
    status: "confirmed",
    isToday: true,
    dogs: [
      { name: "Charlie", breed: "Beagle", image: "/src/assets/charlie-profile.jpg" },
      { name: "Max", breed: "Golden Retriever", image: "/src/assets/max-profile.jpg" }
    ],
    location: {
      name: "Central Park Dog Run",
      distance: "1.2 miles away",
      activity: "Tennis ball session"
    }
  },
  {
    id: "2",
    date: "Tomorrow",
    time: "10:00 AM",
    status: "confirmed",
    dogs: [
      { name: "Luna", breed: "Labrador", image: "/src/assets/bella-profile.jpg" },
      { name: "Rex", breed: "German Shepherd", image: "/src/assets/rex-profile.jpg" }
    ],
    location: {
      name: "Riverside Dog Beach",
      distance: "2.8 miles away",
      activity: "Swimming & fetch"
    }
  },
  {
    id: "3",
    date: "Saturday",
    time: "2:00 PM",
    status: "confirmed",
    isGroup: true,
    dogs: [
      { name: "Milo", breed: "French Bulldog", image: "/src/assets/milo-profile.jpg" }
    ],
    location: {
      name: "Washington Square Park",
      distance: "0.5 miles away",
      activity: "Small dog meetup"
    }
  }
];

const Playdates = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"upcoming" | "pending" | "past">("upcoming");

  const stats = {
    thisWeek: 3,
    total: 12,
    pending: 2
  };

  const filteredPlaydates = mockPlaydates.filter(playdate => {
    switch (activeTab) {
      case "upcoming":
        return playdate.status === "confirmed";
      case "pending":
        return playdate.status === "pending";
      case "past":
        return playdate.status === "past";
      default:
        return true;
    }
  });

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-background border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-3">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Playdates</h1>
        </div>
        <div className="flex space-x-3">
          <Button variant="ghost" size="icon" className="rounded-full">
            <Calendar className="w-5 h-5" />
          </Button>
          <Button size="icon" className="rounded-full">
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Stats Header */}
      <div className="bg-background px-4 py-4 border-b border-border/50">
        <div className="flex justify-between items-center">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-primary">{stats.thisWeek}</h3>
            <p className="text-xs text-muted-foreground font-medium">This Week</p>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-bold text-secondary">{stats.total}</h3>
            <p className="text-xs text-muted-foreground font-medium">Total</p>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-bold text-accent">{stats.pending}</h3>
            <p className="text-xs text-muted-foreground font-medium">Pending</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-background px-4 py-3 border-b border-border/50">
        <div className="flex space-x-1">
          {(["upcoming", "pending", "past"] as const).map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "secondary"}
              size="sm"
              className="flex-1 capitalize"
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>

      {/* Playdates List */}
      <main className="px-4 py-2 pb-20 space-y-4">
        {filteredPlaydates.map((playdate) => (
          <div
            key={playdate.id}
            className={`bg-background rounded-2xl shadow-sm overflow-hidden ${
              playdate.isToday ? "ring-2 ring-primary" : "border border-border"
            }`}
          >
            {playdate.isToday && (
              <div className="bg-primary text-primary-foreground px-4 py-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {playdate.date} • {playdate.time}
                  </span>
                  <span className="bg-white/20 text-xs px-2 py-1 rounded-full">
                    CONFIRMED
                  </span>
                </div>
              </div>
            )}
            
            <div className="p-4">
              {!playdate.isToday && (
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <div className="bg-secondary text-secondary-foreground rounded-full w-8 h-8 flex items-center justify-center mr-3">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-sm font-medium">{playdate.date} • {playdate.time}</span>
                      <p className="text-xs text-muted-foreground">Confirmed</p>
                    </div>
                  </div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
              )}

              <div className="flex items-center mb-3">
                <div className="flex -space-x-2 mr-3">
                  {playdate.dogs.map((dog, index) => (
                    <img
                      key={index}
                      src={dog.image}
                      className="w-12 h-12 rounded-full border-2 border-background object-cover"
                      alt={dog.name}
                    />
                  ))}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold">
                    {playdate.dogs.map(dog => dog.name).join(" & ")}
                    {playdate.isGroup && " & Friends"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {playdate.dogs.map(dog => dog.breed).join(" • ")}
                    {playdate.isGroup && " • Group playdate"}
                  </p>
                </div>
                {playdate.isGroup && (
                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">
                    GROUP
                  </span>
                )}
              </div>

              <div className="bg-muted/50 rounded-lg p-3 mb-3">
                <div className="flex items-center mb-2">
                  <Navigation className="w-4 h-4 text-primary mr-2" />
                  <span className="text-sm font-medium">{playdate.location.name}</span>
                </div>
                <p className="text-xs text-muted-foreground ml-6">
                  {playdate.location.distance} • {playdate.location.activity}
                </p>
              </div>

              <div className="flex space-x-2">
                <Button 
                  variant={playdate.isToday ? "default" : "secondary"} 
                  className="flex-1" 
                  size="sm"
                >
                  {playdate.isGroup ? (
                    <>
                      <Users className="w-4 h-4 mr-1" />
                      View Group
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Message
                    </>
                  )}
                </Button>
                <Button variant="ghost" size="sm">
                  <Navigation className="w-4 h-4" />
                </Button>
                {!playdate.isGroup && (
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {filteredPlaydates.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarPlus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No {activeTab} playdates</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {activeTab === "upcoming" && "All caught up! No more upcoming playdates"}
              {activeTab === "pending" && "No pending playdates"}
              {activeTab === "past" && "No past playdates to show"}
            </p>
            <Button>
              <Plus className="w-4 h-4 mr-1" />
              Schedule New Playdate
            </Button>
          </div>
        )}

        {/* Additional Empty State for Upcoming when all are shown */}
        {activeTab === "upcoming" && filteredPlaydates.length > 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarPlus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
            <p className="text-sm text-muted-foreground mb-4">No more upcoming playdates</p>
            <Button>
              <Plus className="w-4 h-4 mr-1" />
              Schedule New Playdate
            </Button>
          </div>
        )}
      </main>

      <BottomNavigation 
        activeTab="playdates" 
        onTabChange={(tab) => {
          switch (tab) {
            case 'discover':
              navigate('/discover');
              break;
            case 'matches':
              navigate('/matches');
              break;
            case 'playdates':
              // Already on playdates page
              break;
            case 'profile':
              navigate('/profile');
              break;
          }
        }}
      />
    </div>
  );
};

export default Playdates;