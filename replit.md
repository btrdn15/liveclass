# Live Classroom Streaming Platform

## Overview

A real-time educational streaming platform that enables instructors to broadcast live video sessions while students join to watch, participate in chat discussions, and respond to interactive polls. The application provides a complete virtual classroom experience with real-time communication features built on WebSocket technology.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Material Design 3 inspired theme system
- **Real-time**: Socket.IO client for WebSocket connections

**Design System**:
- Material Design 3 principles adapted for educational interfaces
- Three-panel responsive layout (video center, chat sidebar, poll overlay)
- Custom color system using CSS variables with HSL values for light/dark mode support
- Typography hierarchy using Inter for UI and JetBrains Mono for chat/code
- Consistent spacing using Tailwind's 2/4/6/8 unit system

**Key Pages**:
- Home: Dual-mode interface for joining existing rooms or creating new classrooms
- Classroom: Main streaming interface with video, chat, and polling features
- Create Room: Intermediate page that handles room creation flow

### Backend Architecture

**Framework**: Express.js with TypeScript
- **Development Mode**: Vite middleware for hot module replacement
- **Production Mode**: Pre-built static files served via Express
- **WebSocket Server**: Socket.IO for real-time bidirectional communication

**Real-time Communication Pattern**:
- Socket.IO handles all real-time features (chat messages, polls, participant tracking)
- In-memory state management for active room participants and current polls
- Event-driven architecture with dedicated handlers for each feature (messages, polls, votes)

**API Structure**:
- RESTful endpoints for room creation and retrieval
- Socket.IO events for all real-time interactions (chat, polling, participant management)
- Separation of concerns: REST for initial data fetching, WebSockets for live updates

### Data Storage

**Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM with Zod schema validation
- **Schema Design**:
  - Rooms table: Classroom sessions with instructor info and active status
  - Messages table: Chat messages linked to rooms with instructor flag
  - Polls table: Questions with array of options, active status
  - Votes table: Individual poll responses
  - Participants table: Active session participants

**In-Memory State**:
- Current implementation uses `MemStorage` class for development
- Room state tracking (participants, active polls) maintained in-memory on server
- Migration path available to database-backed storage via `IStorage` interface

**Data Flow**:
- Database stores persistent data (rooms, messages, polls, votes)
- In-memory state tracks ephemeral session data (active participants, WebSocket connections)
- Clear separation allows easy swap from MemStorage to database implementation

### Authentication & Authorization

**Current Implementation**: Username-based identification
- No formal authentication system implemented
- Instructor status determined by URL parameters
- Room access controlled by room ID knowledge
- Suitable for MVP/educational demonstration purposes

**Design Consideration**: Architecture supports future OAuth/session-based auth via session middleware already configured (connect-pg-simple)

## External Dependencies

### UI & Component Libraries
- **Radix UI**: Headless accessible component primitives (dialogs, dropdowns, tooltips, etc.)
- **Shadcn/ui**: Pre-styled component library built on Radix
- **Lucide React**: Icon system
- **Embla Carousel**: Carousel/slider functionality

### Real-time Communication
- **Socket.IO**: WebSocket library for bidirectional client-server communication
- Handles chat messages, poll creation/voting, participant presence

### Database & ORM
- **Neon Serverless**: PostgreSQL database provider
- **Drizzle ORM**: Type-safe database queries and migrations
- **Drizzle-Zod**: Schema validation integration

### Forms & Validation
- **React Hook Form**: Form state management
- **@hookform/resolvers**: Validation resolver integration
- **Zod**: Runtime type validation and schema definition

### Styling & Theming
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management
- **clsx & tailwind-merge**: Conditional class name utilities

### Development Tools
- **Vite**: Development server with HMR
- **TypeScript**: Type safety across frontend and backend
- **Replit Plugins**: Development banner, error overlay, cartographer for Replit environment

### Video Streaming
**Note**: Current implementation includes placeholder UI for video streaming. Production implementation would require:
- WebRTC for peer-to-peer video connections
- STUN/TURN servers for NAT traversal
- Media server (e.g., Mediasoup, Janus) for multi-party streaming
- Or third-party service integration (Agora, Twilio, Daily.co)