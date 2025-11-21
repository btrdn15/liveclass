import { useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Room } from "@shared/schema";

export default function CreateRoom() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const instructorName = searchParams.get("instructor") || "";
  const roomName = searchParams.get("name") || "";

  const createRoomMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/rooms", {
        name: roomName,
        instructorName,
        isActive: true,
      });
      return await response.json() as Room;
    },
    onSuccess: (room) => {
      setLocation(`/classroom/${room.id}?username=${encodeURIComponent(instructorName)}&instructor=true`);
    },
  });

  useEffect(() => {
    if (instructorName && roomName) {
      createRoomMutation.mutate();
    } else {
      setLocation("/");
    }
  }, []);

  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Creating classroom...</p>
      </div>
    </div>
  );
}
