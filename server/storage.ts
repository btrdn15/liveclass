import {
  type Room,
  type InsertRoom,
  type Message,
  type InsertMessage,
  type Poll,
  type InsertPoll,
  type Vote,
  type InsertVote,
  type Participant,
  type InsertParticipant,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Room operations
  createRoom(room: InsertRoom): Promise<Room>;
  getRoom(id: string): Promise<Room | undefined>;
  getAllRooms(): Promise<Room[]>;
  updateRoomStatus(id: string, isActive: boolean): Promise<Room | undefined>;

  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByRoom(roomId: string): Promise<Message[]>;

  // Poll operations
  createPoll(poll: InsertPoll): Promise<Poll>;
  getPoll(id: string): Promise<Poll | undefined>;
  getPollsByRoom(roomId: string): Promise<Poll[]>;
  updatePollStatus(id: string, isActive: boolean): Promise<Poll | undefined>;

  // Vote operations
  createVote(vote: InsertVote): Promise<Vote>;
  getVotesByPoll(pollId: string): Promise<Vote[]>;
  hasUserVoted(pollId: string, username: string): Promise<boolean>;

  // Participant operations
  addParticipant(participant: InsertParticipant): Promise<Participant>;
  getParticipantsByRoom(roomId: string): Promise<Participant[]>;
  removeParticipant(roomId: string, username: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private messages: Map<string, Message>;
  private polls: Map<string, Poll>;
  private votes: Map<string, Vote>;
  private participants: Map<string, Participant>;

  constructor() {
    this.rooms = new Map();
    this.messages = new Map();
    this.polls = new Map();
    this.votes = new Map();
    this.participants = new Map();
  }

  // Room operations
  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const id = randomUUID();
    const room: Room = {
      ...insertRoom,
      id,
      createdAt: new Date(),
    };
    this.rooms.set(id, room);
    return room;
  }

  async getRoom(id: string): Promise<Room | undefined> {
    return this.rooms.get(id);
  }

  async getAllRooms(): Promise<Room[]> {
    return Array.from(this.rooms.values());
  }

  async updateRoomStatus(id: string, isActive: boolean): Promise<Room | undefined> {
    const room = this.rooms.get(id);
    if (room) {
      room.isActive = isActive;
      this.rooms.set(id, room);
      return room;
    }
    return undefined;
  }

  // Message operations
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      timestamp: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByRoom(roomId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((msg) => msg.roomId === roomId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  // Poll operations
  async createPoll(insertPoll: InsertPoll): Promise<Poll> {
    const id = randomUUID();
    const poll: Poll = {
      ...insertPoll,
      id,
      createdAt: new Date(),
    };
    this.polls.set(id, poll);
    return poll;
  }

  async getPoll(id: string): Promise<Poll | undefined> {
    return this.polls.get(id);
  }

  async getPollsByRoom(roomId: string): Promise<Poll[]> {
    return Array.from(this.polls.values())
      .filter((poll) => poll.roomId === roomId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updatePollStatus(id: string, isActive: boolean): Promise<Poll | undefined> {
    const poll = this.polls.get(id);
    if (poll) {
      poll.isActive = isActive;
      this.polls.set(id, poll);
      return poll;
    }
    return undefined;
  }

  // Vote operations
  async createVote(insertVote: InsertVote): Promise<Vote> {
    const id = randomUUID();
    const vote: Vote = {
      ...insertVote,
      id,
      timestamp: new Date(),
    };
    this.votes.set(id, vote);
    return vote;
  }

  async getVotesByPoll(pollId: string): Promise<Vote[]> {
    return Array.from(this.votes.values()).filter((vote) => vote.pollId === pollId);
  }

  async hasUserVoted(pollId: string, username: string): Promise<boolean> {
    return Array.from(this.votes.values()).some(
      (vote) => vote.pollId === pollId && vote.username === username
    );
  }

  // Participant operations
  async addParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const id = randomUUID();
    const participant: Participant = {
      ...insertParticipant,
      id,
      joinedAt: new Date(),
    };
    this.participants.set(id, participant);
    return participant;
  }

  async getParticipantsByRoom(roomId: string): Promise<Participant[]> {
    return Array.from(this.participants.values())
      .filter((p) => p.roomId === roomId)
      .sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime());
  }

  async removeParticipant(roomId: string, username: string): Promise<void> {
    const participantEntry = Array.from(this.participants.entries()).find(
      ([, p]) => p.roomId === roomId && p.username === username
    );
    if (participantEntry) {
      this.participants.delete(participantEntry[0]);
    }
  }
}

export const storage = new MemStorage();
