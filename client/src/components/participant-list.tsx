import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { X, Users, Crown } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Participant } from "@shared/schema";

interface ParticipantListProps {
  participants: Participant[];
  onClose: () => void;
}

export default function ParticipantList({ participants, onClose }: ParticipantListProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[80vh] flex flex-col animate-in slide-in-from-right duration-300">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl">Participants</CardTitle>
              <Badge variant="secondary" data-testid="badge-total-participants">
                {participants.length}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-participants"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full">
            {participants.length === 0 ? (
              <div className="text-center py-12 px-6">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">No participants yet</p>
              </div>
            ) : (
              <div className="p-4 space-y-2">
                {participants.map((participant, index) => (
                  <div
                    key={participant.id || index}
                    className="flex items-center gap-3 p-3 rounded-md border hover-elevate"
                    data-testid={`participant-${index}`}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className={participant.isInstructor ? "bg-primary text-primary-foreground" : ""}>
                        {getInitials(participant.username)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{participant.username}</p>
                        {participant.isInstructor && (
                          <Crown className="h-4 w-4 text-primary flex-shrink-0" />
                        )}
                      </div>
                      {participant.joinedAt && (
                        <p className="text-xs text-muted-foreground">
                          Joined {formatDistanceToNow(new Date(participant.joinedAt), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                    {participant.isInstructor && (
                      <Badge variant="default" className="flex-shrink-0">
                        Instructor
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
