# Design Guidelines: Live Classroom Streaming Platform

## Design Approach
**System Selected:** Material Design 3 principles with adaptations for real-time educational interfaces
**Rationale:** Provides robust patterns for complex, data-rich applications with multiple simultaneous information streams. Excellent foundation for handling real-time updates, modal states, and multi-panel layouts.

## Layout Architecture

**Primary Layout Pattern:** Three-panel desktop layout with responsive collapse
- Main video area (center, 60-70% width)
- Chat sidebar (right, 25-30% width, collapsible)
- Control/polling bottom panel (expandable overlay)

**Spacing System:** Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 or p-6
- Section gaps: gap-4 or gap-6
- Large margins: m-8 for major separations

**Container Strategy:**
- Video container: aspect-ratio-16/9 with max-h-screen considerations
- Chat container: fixed height with overflow-scroll
- Poll panel: slide-up overlay with backdrop blur

## Typography Hierarchy

**Font Stack:** Google Fonts - Inter (primary) + JetBrains Mono (chat/code)

**Scale:**
- Stream title: text-2xl font-semibold
- Section headers: text-lg font-medium
- Body text: text-base
- Chat messages: text-sm
- Metadata/timestamps: text-xs font-normal
- Poll questions: text-xl font-semibold
- Poll options: text-base

## Core Components

### Video Player
- 16:9 aspect ratio container with controls overlay
- Participant count badge (top-right)
- Connection status indicator (top-left)
- Volume/fullscreen controls (bottom bar)
- Loading states with skeleton screens

### Real-Time Chat Panel
- Scrollable message list with auto-scroll to latest
- Message bubbles: instructor vs. student visual distinction
- Compact input field at bottom with send button
- Timestamps on hover
- Join/leave system notifications (muted styling)
- Active users count header

### Interactive Polling
- Slide-up panel from bottom (25-30% viewport height)
- Poll question with large text prominence
- Radio/checkbox options with progress bars showing live results
- Submit button with loading state
- Results view: percentage bars with vote counts
- Poll history accordion

### Navigation & Controls
- Top app bar: classroom name, participant count, leave button
- Floating action buttons: toggle chat, raise hand, settings
- Instructor controls: start/stop stream, launch poll, mute all

## Interaction Patterns

**Real-Time Updates:**
- Subtle pulse animation for new chat messages (if not in focus)
- Smooth progress bar transitions for live poll results
- Badge notifications for collapsed panels
- Toast notifications for important events (user joined, poll started)

**State Management:**
- Loading states: skeleton screens for video, shimmer for chat
- Empty states: instructional messages with icons
- Error states: retry buttons with clear messaging
- Connection quality indicators: green/yellow/red dots

## Responsive Behavior

**Desktop (lg+):** Three-panel layout
**Tablet (md):** Collapsible sidebar, floating chat toggle
**Mobile:** Single-column stack, bottom sheet for chat/polls

**Mobile Priority:**
- Video takes full width
- Bottom tabs: Chat / Poll / Participants
- Compact controls with icon-only buttons

## Critical UX Principles

1. **Video First:** Stream is always visible, other panels are supplementary
2. **Minimal Distraction:** Muted notifications, subtle transitions
3. **Clear Hierarchy:** Active poll > new chat > passive elements
4. **Instant Feedback:** All actions show immediate loading/success states
5. **Accessibility:** Keyboard navigation, screen reader labels, high contrast ratios

## Images
No hero images required. This is a web application focused on functional UI.

**Icons:** Use Material Icons via CDN for consistency
- Video controls: play_arrow, pause, volume_up, fullscreen
- Chat: send, chat, person_add
- Polling: poll, check_circle, bar_chart
- System: wifi, error, settings

## Animations
Minimal and purposeful only:
- Chat message slide-in: 200ms ease-out
- Poll results bars: 400ms smooth growth
- Panel transitions: 300ms slide with ease-in-out
- No decorative animations