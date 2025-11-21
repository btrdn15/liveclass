import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Video, Users, BarChart3 } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [instructorName, setInstructorName] = useState("");

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && roomId.trim()) {
      setLocation(`/classroom/${roomId}?username=${encodeURIComponent(username)}`);
    }
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (instructorName.trim() && newRoomName.trim()) {
      setLocation(`/create?instructor=${encodeURIComponent(instructorName)}&name=${encodeURIComponent(newRoomName)}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-md bg-primary flex items-center justify-center">
              <Video className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-semibold text-foreground">Live Classroom</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Real-time streaming, chat, and interactive polling
          </p>
        </div>

        <Tabs defaultValue="join" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="join" data-testid="tab-join">Join Classroom</TabsTrigger>
            <TabsTrigger value="create" data-testid="tab-create">Create Classroom</TabsTrigger>
          </TabsList>

          <TabsContent value="join">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Join a Classroom</CardTitle>
                <CardDescription>
                  Enter your details to join an existing classroom session
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoinRoom} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="username">Your Name</Label>
                    <Input
                      id="username"
                      data-testid="input-username"
                      placeholder="Enter your name"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="roomId">Room ID</Label>
                    <Input
                      id="roomId"
                      data-testid="input-room-id"
                      placeholder="Enter room ID"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    data-testid="button-join-room"
                  >
                    <Users className="mr-2 h-5 w-5" />
                    Join Classroom
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Create a Classroom</CardTitle>
                <CardDescription>
                  Start a new classroom session as an instructor
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateRoom} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="instructorName">Instructor Name</Label>
                    <Input
                      id="instructorName"
                      data-testid="input-instructor-name"
                      placeholder="Enter your name"
                      value={instructorName}
                      onChange={(e) => setInstructorName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newRoomName">Classroom Name</Label>
                    <Input
                      id="newRoomName"
                      data-testid="input-room-name"
                      placeholder="e.g., Introduction to React"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    data-testid="button-create-room"
                  >
                    <Video className="mr-2 h-5 w-5" />
                    Create Classroom
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Card className="text-center p-6">
            <Video className="h-8 w-8 mx-auto mb-3 text-primary" />
            <h3 className="font-medium mb-1">Live Streaming</h3>
            <p className="text-sm text-muted-foreground">
              HD video streaming with WebRTC
            </p>
          </Card>
          <Card className="text-center p-6">
            <Users className="h-8 w-8 mx-auto mb-3 text-primary" />
            <h3 className="font-medium mb-1">Real-time Chat</h3>
            <p className="text-sm text-muted-foreground">
              Instant messaging with all participants
            </p>
          </Card>
          <Card className="text-center p-6">
            <BarChart3 className="h-8 w-8 mx-auto mb-3 text-primary" />
            <h3 className="font-medium mb-1">Live Polling</h3>
            <p className="text-sm text-muted-foreground">
              Interactive polls with real-time results
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
