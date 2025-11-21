import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { io, Socket } from "socket.io-client";
import VideoPlayer from "@/components/video-player";
import ChatPanel from "@/components/chat-panel";
import PollPanel from "@/components/poll-panel";
import ParticipantList from "@/components/participant-list";
import ConnectionStatus from "@/components/connection-status";
import InstructorControls from "@/components/instructor-controls";
import { Button } from "@/components/ui/button";
import { LogOut, MessageSquare, Users as UsersIcon, BarChart3 } from "lucide-react";
import type { Room, Message, Poll, Participant } from "@shared/schema";

export default function Classroom() {
  const [, params] = useRoute("/classroom/:roomId");
  const [, setLocation] = useLocation();
  const roomId = params?.roomId || "";
  
  const searchParams = new URLSearchParams(window.location.search);
  const username = searchParams.get("username") || "";
  const isInstructor = searchParams.get("instructor") === "true";

  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [currentPoll, setCurrentPoll] = useState<Poll | null>(null);
  const [pollResults, setPollResults] = useState<Record<number, number>>({});
  const [connectionStatus, setConnectionStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");
  const [showChat, setShowChat] = useState(true);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showPoll, setShowPoll] = useState(false);

  const { data: room, isLoading } = useQuery<Room>({
    queryKey: ["/api/rooms", roomId],
  });

  useEffect(() => {
    if (!roomId || !username) {
      setLocation("/");
      return;
    }

    const newSocket = io(window.location.origin, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      setConnectionStatus("connected");
      newSocket.emit("join-room", { roomId, username, isInstructor });
    });

    newSocket.on("disconnect", () => {
      setConnectionStatus("disconnected");
    });

    newSocket.on("room-state", (state: { messages: Message[], participants: Participant[], currentPoll: Poll | null, pollResults: Record<number, number> }) => {
      setMessages(state.messages);
      setParticipants(state.participants);
      setCurrentPoll(state.currentPoll);
      setPollResults(state.pollResults);
    });

    newSocket.on("new-message", (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on("user-joined", (participant: Participant) => {
      setParticipants(prev => [...prev, participant]);
    });

    newSocket.on("user-left", (data: { username: string }) => {
      setParticipants(prev => prev.filter(p => p.username !== data.username));
    });

    newSocket.on("new-poll", (poll: Poll) => {
      setCurrentPoll(poll);
      setPollResults({});
      setShowPoll(true);
    });

    newSocket.on("poll-results", (results: Record<number, number>) => {
      setPollResults(results);
    });

    newSocket.on("poll-closed", () => {
      setCurrentPoll(null);
      setShowPoll(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [roomId, username, isInstructor, setLocation]);

  const handleLeaveRoom = () => {
    if (socket) {
      socket.disconnect();
    }
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading classroom...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 p-4 border-b bg-card">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <ConnectionStatus status={connectionStatus} />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold truncate" data-testid="text-room-name">
              {room?.name || "Classroom"}
            </h1>
            <p className="text-sm text-muted-foreground truncate">
              Instructor: {room?.instructorName}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowChat(!showChat)}
            className="md:hidden"
            data-testid="button-toggle-chat"
          >
            <MessageSquare className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowParticipants(!showParticipants)}
            data-testid="button-toggle-participants"
          >
            <UsersIcon className="h-5 w-5" />
          </Button>
          {currentPoll && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowPoll(!showPoll)}
              data-testid="button-toggle-poll"
            >
              <BarChart3 className="h-5 w-5" />
            </Button>
          )}
          <Button
            variant="destructive"
            onClick={handleLeaveRoom}
            data-testid="button-leave-room"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Leave
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Area */}
        <div className="flex-1 flex flex-col p-4 overflow-hidden">
          <VideoPlayer
            roomId={roomId}
            isInstructor={isInstructor}
            participantCount={participants.length}
          />
          
          {/* Instructor Controls */}
          {isInstructor && (
            <div className="mt-4 flex justify-center">
              <InstructorControls socket={socket} roomId={roomId} />
            </div>
          )}
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="w-full md:w-80 lg:w-96 border-l bg-card">
            <ChatPanel
              socket={socket}
              messages={messages}
              username={username}
              isInstructor={isInstructor}
              roomId={roomId}
            />
          </div>
        )}
      </div>

      {/* Poll Panel Overlay */}
      {showPoll && currentPoll && (
        <PollPanel
          socket={socket}
          poll={currentPoll}
          results={pollResults}
          username={username}
          isInstructor={isInstructor}
          onClose={() => setShowPoll(false)}
        />
      )}

      {/* Participants Panel */}
      {showParticipants && (
        <ParticipantList
          participants={participants}
          onClose={() => setShowParticipants(false)}
        />
      )}
    </div>
  );
}
