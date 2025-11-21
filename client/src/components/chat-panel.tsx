import { useState, useEffect, useRef } from "react";
import { Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Send, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Message } from "@shared/schema";

interface ChatPanelProps {
  socket: Socket | null;
  messages: Message[];
  username: string;
  isInstructor: boolean;
  roomId: string;
}

export default function ChatPanel({ socket, messages, username, isInstructor, roomId }: ChatPanelProps) {
  const [messageInput, setMessageInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageInput.trim() && socket) {
      socket.emit("send-message", {
        roomId,
        username,
        content: messageInput.trim(),
        isInstructor,
      });
      setMessageInput("");
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Chat</h2>
          <Badge variant="secondary" className="ml-auto" data-testid="badge-message-count">
            {messages.length}
          </Badge>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground">No messages yet</p>
              <p className="text-xs text-muted-foreground mt-1">Start the conversation!</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={message.id || index}
                className={`flex flex-col gap-1 ${
                  message.username === username ? "items-end" : "items-start"
                }`}
                data-testid={`message-${index}`}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium">{message.username}</span>
                  {message.isInstructor && (
                    <Badge variant="default" className="h-5 text-xs px-1.5">
                      Instructor
                    </Badge>
                  )}
                  {message.timestamp && (
                    <span className="opacity-70">
                      {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                    </span>
                  )}
                </div>
                <div
                  className={`max-w-[85%] rounded-md px-3 py-2 text-sm font-mono ${
                    message.username === username
                      ? "bg-primary text-primary-foreground"
                      : message.isInstructor
                      ? "bg-accent text-accent-foreground border border-accent-border"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 font-mono"
            data-testid="input-message"
          />
          <Button type="submit" size="icon" data-testid="button-send-message">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
