import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { storage } from "./storage";
import {
  insertRoomSchema,
  insertMessageSchema,
  insertPollSchema,
  insertVoteSchema,
  insertParticipantSchema,
} from "@shared/schema";

interface RoomState {
  participants: Map<string, { username: string; isInstructor: boolean; socketId: string }>;
  currentPoll: string | null;
}

const roomStates = new Map<string, RoomState>();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Initialize Socket.IO
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // REST API Routes
  app.post("/api/rooms", async (req, res) => {
    try {
      const roomData = insertRoomSchema.parse(req.body);
      const room = await storage.createRoom(roomData);
      roomStates.set(room.id, {
        participants: new Map(),
        currentPoll: null,
      });
      res.json(room);
    } catch (error) {
      res.status(400).json({ error: "Invalid room data" });
    }
  });

  app.get("/api/rooms/:id", async (req, res) => {
    const room = await storage.getRoom(req.params.id);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }
    res.json(room);
  });

  app.get("/api/rooms", async (_req, res) => {
    const rooms = await storage.getAllRooms();
    res.json(rooms);
  });

  // WebSocket Events
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("join-room", async (data: { roomId: string; username: string; isInstructor: boolean }) => {
      const { roomId, username, isInstructor } = data;

      try {
        // Join socket room
        socket.join(roomId);

        // Initialize room state if needed
        if (!roomStates.has(roomId)) {
          roomStates.set(roomId, {
            participants: new Map(),
            currentPoll: null,
          });
        }

        const roomState = roomStates.get(roomId)!;

        // Check if participant already exists (reconnect scenario)
        const wasReconnect = roomState.participants.has(username);
        
        if (wasReconnect) {
          // Remove old participant from roomState and storage BEFORE notifying
          roomState.participants.delete(username);
          await storage.removeParticipant(roomId, username);
          // Now notify all clients that the old participant left
          io.to(roomId).emit("user-left", { username });
        }

        // Add new participant to room state
        roomState.participants.set(username, { username, isInstructor, socketId: socket.id });

        // Add participant to storage
        const participant = await storage.addParticipant({
          roomId,
          username,
          isInstructor,
        });

        // Get current room state
        const messages = await storage.getMessagesByRoom(roomId);
        const participants = await storage.getParticipantsByRoom(roomId);
        
        let currentPoll = null;
        let pollResults = {};
        
        if (roomState.currentPoll) {
          currentPoll = await storage.getPoll(roomState.currentPoll);
          const votes = await storage.getVotesByPoll(roomState.currentPoll);
          pollResults = votes.reduce((acc, vote) => {
            acc[vote.optionIndex] = (acc[vote.optionIndex] || 0) + 1;
            return acc;
          }, {} as Record<number, number>);
        }

        // Send current state to joining user
        socket.emit("room-state", {
          messages,
          participants,
          currentPoll,
          pollResults,
        });

        // Notify other clients (excluding the joining one) about the new participant
        socket.to(roomId).emit("user-joined", participant);

        console.log(`User ${username} joined room ${roomId}`);
      } catch (error) {
        console.error("Error joining room:", error);
        socket.emit("error", { message: "Failed to join room" });
      }
    });

    socket.on("send-message", async (data: { roomId: string; username: string; content: string; isInstructor: boolean }) => {
      try {
        const messageData = insertMessageSchema.parse(data);
        const message = await storage.createMessage(messageData);
        
        // Broadcast to all clients in the room
        io.to(data.roomId).emit("new-message", message);
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("create-poll", async (data: { roomId: string; question: string; options: string[] }) => {
      try {
        const pollData = insertPollSchema.parse(data);
        const poll = await storage.createPoll(pollData);

        const roomState = roomStates.get(data.roomId);
        if (roomState) {
          roomState.currentPoll = poll.id;
        }

        // Broadcast new poll to all clients
        io.to(data.roomId).emit("new-poll", poll);
      } catch (error) {
        console.error("Error creating poll:", error);
        socket.emit("error", { message: "Failed to create poll" });
      }
    });

    socket.on("vote", async (data: { pollId: string; username: string; optionIndex: number }) => {
      try {
        const voteData = insertVoteSchema.parse(data);
        
        // Check if user already voted
        const hasVoted = await storage.hasUserVoted(data.pollId, data.username);
        if (hasVoted) {
          socket.emit("error", { message: "You have already voted" });
          return;
        }

        await storage.createVote(voteData);

        // Get updated results
        const votes = await storage.getVotesByPoll(data.pollId);
        const results = votes.reduce((acc, vote) => {
          acc[vote.optionIndex] = (acc[vote.optionIndex] || 0) + 1;
          return acc;
        }, {} as Record<number, number>);

        // Get poll to find roomId
        const poll = await storage.getPoll(data.pollId);
        if (poll) {
          // Broadcast updated results to all clients
          io.to(poll.roomId).emit("poll-results", results);
        }
      } catch (error) {
        console.error("Error voting:", error);
        socket.emit("error", { message: "Failed to vote" });
      }
    });

    socket.on("close-poll", async (data: { pollId: string }) => {
      try {
        const poll = await storage.updatePollStatus(data.pollId, false);
        if (poll) {
          const roomState = roomStates.get(poll.roomId);
          if (roomState && roomState.currentPoll === data.pollId) {
            roomState.currentPoll = null;
          }

          // Notify all clients
          io.to(poll.roomId).emit("poll-closed");
        }
      } catch (error) {
        console.error("Error closing poll:", error);
      }
    });

    socket.on("disconnect", async () => {
      console.log("Client disconnected:", socket.id);

      // Find and remove participant from all rooms
      for (const [roomId, roomState] of roomStates.entries()) {
        const participantEntry = Array.from(roomState.participants.entries()).find(
          ([, data]) => data.socketId === socket.id
        );

        if (participantEntry) {
          const [username] = participantEntry;
          
          // Remove from both roomState and storage
          roomState.participants.delete(username);
          await storage.removeParticipant(roomId, username);

          // Notify others
          io.to(roomId).emit("user-left", { username });
          
          console.log(`User ${username} left room ${roomId}`);
        }
      }
    });
  });

  return httpServer;
}
