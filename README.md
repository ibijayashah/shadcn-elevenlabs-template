# ElevenLabs React Integration Guide

This guide demonstrates how to integrate ElevenLabs conversational AI into a React application.

## Prerequisites

Before you begin, ensure you have the following installed and configured:

### 1. React

- **React** version 18 or higher
- **React DOM** version 18 or higher

### 2. shadcn/ui Components

This integration uses shadcn/ui components. You'll need:

- **Button** component (`@/components/ui/button`)
- **Card** component (`@/components/ui/card`) with sub-components:
  - `CardContent`
  - `CardHeader`
  - `CardTitle`

### 3. Lucide React Icons

- **lucide-react** package for icons:
  - `MessageCircle`
  - `Mic`
  - `MicOff`
  - `Send`
  - `Volume2`
  - `VolumeX`
  - `X`

### 4. ElevenLabs Package

- **@elevenlabs/react** - The official ElevenLabs React SDK

### 5. Utility Libraries

- **clsx** or **tailwind-merge** for className utilities (used via `@/lib/utils`)

## Installation

### Step 1: Install Dependencies

```bash
npm install @elevenlabs/react lucide-react
# or
pnpm add @elevenlabs/react lucide-react
# or
yarn add @elevenlabs/react lucide-react
```

### Step 2: Install shadcn/ui Components

If you haven't already set up shadcn/ui, initialize it:

```bash
npx shadcn@latest init
```

Then add the required components:

```bash
npx shadcn@latest add button card
```

### Step 3: Set Up Environment Variables

Create or update your `.env` file with your ElevenLabs Agent ID:

```env
VITE_ELEVENLABS_AGENT_ID=your_agent_id_here
```

You can get your Agent ID from the [ElevenLabs Dashboard](https://elevenlabs.io/app/agents).

## Usage

### Basic Implementation

1. Copy the `elevenlabs-integration-example.tsx` file to your components directory.

2. Import and use the component in your application:

```tsx
import { ElevenLabsConversation } from "@/components/elevenlabs-integration-example";

function App() {
  return (
    <div>
      <ElevenLabsConversation />
    </div>
  );
}
```

### With Custom Agent ID

You can also pass an agent ID directly as a prop:

```tsx
<ElevenLabsConversation agentId="your-custom-agent-id" />
```

### With Custom Styling

```tsx
<ElevenLabsConversation className="custom-class" />
```

## Features

The integration includes:

- ✅ **Voice Conversation** - Real-time voice interaction with AI agent
- ✅ **Text Messages** - Send text messages alongside voice
- ✅ **Microphone Control** - Mute/unmute microphone
- ✅ **Volume Control** - Adjust or mute audio output
- ✅ **Message History** - View conversation history
- ✅ **Auto-scroll** - Automatically scrolls to latest messages
- ✅ **Connection Status** - Visual feedback for connection state
- ✅ **WebRTC Support** - Uses WebRTC for low-latency communication

## Component API

### Props

| Prop        | Type     | Required | Default                    | Description              |
| ----------- | -------- | -------- | -------------------------- | ------------------------ |
| `agentId`   | `string` | No       | `VITE_ELEVENLABS_AGENT_ID` | Your ElevenLabs agent ID |
| `className` | `string` | No       | -                          | Additional CSS classes   |

### Hook: `useConversation`

The component uses the `useConversation` hook from `@elevenlabs/react` with the following configuration:

- `micMuted` - Controls microphone mute state
- `volume` - Controls audio output volume (0-1)
- `onConnect` - Callback when connection is established
- `onDisconnect` - Callback when connection is closed
- `onMessage` - Callback when a message is received
- `onError` - Callback when an error occurs

### Methods

- `conversation.startSession({ agentId, connectionType })` - Start a new conversation
- `conversation.endSession()` - End the current conversation
- `conversation.sendUserMessage(message)` - Send a text message
- `conversation.status` - Current connection status (`'connected' | 'disconnected'`)
- `conversation.isSpeaking` - Whether the agent is currently speaking

## Browser Requirements

- Modern browser with WebRTC support
- Microphone access permissions
- HTTPS (required for microphone access in production)

## Troubleshooting

### Microphone Permission Issues

If you encounter microphone permission errors:

1. Ensure your site is served over HTTPS (or localhost for development)
2. Check browser permissions in settings
3. Verify microphone access is granted

### Connection Issues

- Verify your Agent ID is correct
- Check your ElevenLabs account status
- Ensure you have an active internet connection
- Check browser console for detailed error messages

### Component Not Rendering

- Verify all shadcn/ui components are properly installed
- Check that Tailwind CSS is configured correctly
- Ensure all required icons from `lucide-react` are imported

## Example Project Structure

```
your-project/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   └── card.tsx
│   │   └── elevenlabs-integration-example.tsx
│   ├── lib/
│   │   └── utils.ts
│   └── App.tsx
├── .env
└── package.json
```

## Additional Resources

- [ElevenLabs Documentation](https://elevenlabs.io/docs)
- [ElevenLabs React SDK](https://github.com/elevenlabs/elevenlabs-react)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Lucide Icons](https://lucide.dev)
