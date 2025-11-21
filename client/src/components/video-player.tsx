import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Users, Video } from "lucide-react";

interface VideoPlayerProps {
  roomId: string;
  isInstructor: boolean;
  participantCount: number;
}

export default function VideoPlayer({ roomId, isInstructor, participantCount }: VideoPlayerProps) {
  return (
    <Card className="flex-1 flex flex-col overflow-hidden">
      <div className="relative flex-1 bg-muted flex items-center justify-center">
        {/* Video placeholder - WebRTC would be implemented here in production */}
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
          <div className="text-center">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Video className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">
              {isInstructor ? "Your Stream" : "Instructor Stream"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              {isInstructor 
                ? "Video streaming would be initialized here using WebRTC peer connections"
                : "Receiving instructor's video stream via WebRTC"
              }
            </p>
          </div>
        </div>

        {/* Participant count badge */}
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="flex items-center gap-2 px-3 py-1.5" data-testid="badge-participant-count">
            <Users className="h-4 w-4" />
            <span className="font-medium">{participantCount}</span>
          </Badge>
        </div>

        {/* Connection quality indicator */}
        <div className="absolute top-4 left-4">
          <Badge variant="secondary" className="flex items-center gap-2 px-3 py-1.5">
            <div className="h-2 w-2 rounded-full bg-status-online animate-pulse" />
            <span className="text-xs font-medium">Live</span>
          </Badge>
        </div>
      </div>
    </Card>
  );
}
