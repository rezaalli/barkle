import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const NotificationTest = () => {
  const [testTitle, setTestTitle] = useState("Test Notification");
  const [testMessage, setTestMessage] = useState("This is a test push notification!");
  const { addNotification, requestNotificationPermission } = useNotifications();
  const { user } = useAuth();

  const handleTestInAppNotification = () => {
    addNotification({
      title: testTitle,
      message: testMessage,
      type: 'general'
    });
    toast.success("In-app notification sent!");
  };

  const handleTestPushNotification = async () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('send-push-notification', {
        body: {
          userId: user.id,
          title: testTitle,
          message: testMessage,
          type: 'test'
        }
      });

      if (error) {
        console.error('Error sending test notification:', error);
        toast.error("Failed to send push notification");
      } else {
        toast.success("Push notification sent! (Check your browser notifications)");
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to send push notification");
    }
  };

  const handleRequestPermission = async () => {
    try {
      await requestNotificationPermission();
      toast.success("Notification permission requested!");
    } catch (error) {
      console.error('Error requesting permission:', error);
      toast.error("Failed to request permission");
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>🧪 Notification Testing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium">Title:</label>
          <Input
            value={testTitle}
            onChange={(e) => setTestTitle(e.target.value)}
            placeholder="Notification title"
          />
        </div>
        
        <div>
          <label className="text-sm font-medium">Message:</label>
          <Input
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="Notification message"
          />
        </div>

        <div className="space-y-2">
          <Button 
            onClick={handleRequestPermission}
            variant="outline" 
            className="w-full"
          >
            Request Push Permission
          </Button>
          
          <Button 
            onClick={handleTestInAppNotification}
            variant="secondary" 
            className="w-full"
          >
            Test In-App Notification
          </Button>
          
          <Button 
            onClick={handleTestPushNotification}
            className="w-full"
          >
            Test Push Notification
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          <p><strong>Permission Status:</strong> {Notification.permission}</p>
          <p><strong>Service Worker:</strong> {navigator.serviceWorker ? "Supported" : "Not supported"}</p>
        </div>
      </CardContent>
    </Card>
  );
};