import React, { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { initializeCapacitor } from "./utils/capacitor";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import OwnerVerification from "./pages/OwnerVerification";
import PetHealthVerification from "./pages/PetHealthVerification";
import Discovery from "./pages/Discovery";
import Filters from "./pages/Filters";
import Matches from "./pages/Matches";
import ChatConversation from "./pages/ChatConversation";
import Playdates from "./pages/Playdates";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import NotificationTest from "./pages/NotificationTest";
import { ProfileCreation } from "./components/ProfileCreation";
import { DogProfileEditor } from "./components/DogProfileEditor";


// Create QueryClient outside component to avoid hooks issues
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

const App = () => {
  useEffect(() => {
    initializeCapacitor();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dog-editor" element={<DogProfileEditor />} />
            <Route path="/dog-editor/:dogId" element={<DogProfileEditor />} />
            <Route path="/verification" element={<OwnerVerification />} />
            <Route path="/owner-verification" element={<OwnerVerification />} />
            <Route path="/health-verification" element={<PetHealthVerification />} />
            <Route path="/discover" element={<Discovery />} />
            <Route path="/filters" element={<Filters />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/playdates" element={<Playdates />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/chat/:matchId" element={<ChatConversation />} />
            <Route path="/notification-test" element={<NotificationTest />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
