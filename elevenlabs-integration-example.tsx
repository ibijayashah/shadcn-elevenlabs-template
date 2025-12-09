"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useConversation } from "@elevenlabs/react";
import {
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ElevenLabsConversationProps {
  agentId?: string;
  className?: string;
}

/**
 * ElevenLabs Conversation Component
 *
 * This component demonstrates how to integrate ElevenLabs conversational AI
 * into a React application using the @elevenlabs/react package.
 *
 * Features:
 * - Voice conversation with AI agent
 * - Text message support
 * - Microphone mute/unmute
 * - Volume control
 * - Real-time message display
 * - WebRTC connection
 */
export function ElevenLabsConversation({
  agentId,
  className,
}: ElevenLabsConversationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [textMessage, setTextMessage] = useState("");
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get agent ID from prop or environment variable
  const finalAgentId =
    agentId || import.meta.env.VITE_ELEVENLABS_AGENT_ID || "";

  /**
   * Initialize the ElevenLabs conversation hook
   * This hook manages the connection state and handles all conversation events
   */
  const conversation = useConversation({
    micMuted,
    volume,
    onConnect: () => {
      setIsConnecting(false);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Connected! How can I help you today?" },
      ]);
    },
    onDisconnect: () => {
      setIsConnecting(false);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Disconnected." },
      ]);
    },
    onMessage: (message: unknown) => {
      // Log all messages for debugging
      console.log("Received message:", message);

      // Handle different message types from ElevenLabs
      // Messages can be: user transcriptions, assistant replies, or debug messages
      let content = "";
      let role: "user" | "assistant" = "assistant";

      // Type guard for message object
      if (typeof message === "string") {
        // Direct string message
        content = message;
        role = "assistant";
      } else if (message && typeof message === "object") {
        const msg = message as Record<string, unknown>;

        // Check for different message structures
        if (msg.type === "user_message" || msg.type === "user_transcription") {
          content =
            (msg.message as string) ||
            (msg.text as string) ||
            (msg.transcription as string) ||
            "";
          role = "user";
        } else if (
          msg.type === "assistant_message" ||
          msg.type === "assistant_reply"
        ) {
          content =
            (msg.message as string) ||
            (msg.text as string) ||
            (msg.reply as string) ||
            "";
          role = "assistant";
        } else if (msg.message) {
          // Generic message with message field
          content = String(msg.message);
          role = msg.role === "user" ? "user" : "assistant";
        } else if (msg.text) {
          // Generic message with text field
          content = String(msg.text);
          role = msg.role === "user" ? "user" : "assistant";
        }
      }

      // Only add non-empty messages
      if (content && content.trim()) {
        setMessages((prev) => {
          // Avoid duplicate messages
          const lastMessage = prev[prev.length - 1];
          if (
            lastMessage &&
            lastMessage.content === content &&
            lastMessage.role === role
          ) {
            return prev;
          }
          return [
            ...prev,
            {
              role,
              content: content.trim(),
            },
          ];
        });
      }
    },
    onError: (error) => {
      console.error("ElevenLabs conversation error:", error);
      setIsConnecting(false);
    },
  });

  /**
   * Start a new conversation session
   * Requests microphone permission and establishes WebRTC connection
   */
  const handleStartSession = async () => {
    if (!finalAgentId) {
      alert(
        "Agent ID is not configured. Please set VITE_ELEVENLABS_AGENT_ID environment variable or pass agentId prop."
      );
      return;
    }

    try {
      setIsConnecting(true);
      setMessages([]);

      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });

      await conversation.startSession({
        agentId: finalAgentId,
        connectionType: "webrtc", // or 'websocket'
      });
    } catch (error) {
      console.error("Failed to start session:", error);
      setIsConnecting(false);
      alert(
        "Failed to start conversation. Please check your microphone permissions."
      );
    }
  };

  /**
   * End the current conversation session
   */
  const handleEndSession = async () => {
    try {
      await conversation.endSession();
      setMessages([]);
    } catch (error) {
      console.error("Failed to end session:", error);
    }
  };

  /**
   * Send a text message to the agent
   */
  const handleSendMessage = () => {
    if (textMessage.trim() && conversation.status === "connected") {
      const messageContent = textMessage.trim();
      // Add user message to the UI immediately
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          content: messageContent,
        },
      ]);
      // Send the message to the agent
      conversation.sendUserMessage(messageContent);
      // Clear the input
      setTextMessage("");
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleMic = () => {
    setMicMuted(!micMuted);
  };

  const toggleVolume = () => {
    setVolume(volume > 0 ? 0 : 0.8);
  };

  return (
    <div className={cn("fixed bottom-4 right-4 z-50", className)}>
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="rounded-full h-14 w-14 shadow-lg hover:scale-110 transition-transform"
          aria-label="Open conversation"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      ) : (
        <Card className="w-[400px] h-[600px] flex flex-col shadow-2xl border-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b">
            <CardTitle className="text-lg">AI Assistant</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsOpen(false);
                if (conversation.status === "connected") {
                  handleEndSession();
                }
              }}
              aria-label="Close conversation"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && !isConnecting && (
                <div className="text-center text-muted-foreground py-8">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Start a conversation to begin</p>
                </div>
              )}
              {isConnecting && (
                <div className="text-center text-muted-foreground py-8">
                  <div className="animate-pulse">Connecting...</div>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-lg px-4 py-2",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Controls and input */}
            <div className="border-t p-4 space-y-3">
              {conversation.status === "connected" && (
                <>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={toggleMic}
                      aria-label={
                        micMuted ? "Unmute microphone" : "Mute microphone"
                      }
                    >
                      {micMuted ? (
                        <MicOff className="h-4 w-4" />
                      ) : (
                        <Mic className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={toggleVolume}
                      aria-label={volume > 0 ? "Mute volume" : "Unmute volume"}
                    >
                      {volume > 0 ? (
                        <Volume2 className="h-4 w-4" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                    </Button>
                    <div className="flex-1 text-xs text-muted-foreground text-center">
                      {conversation.isSpeaking ? "Speaking..." : "Listening..."}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleEndSession}
                    >
                      End
                    </Button>
                  </div>
                  {/* Text input for sending messages */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={textMessage}
                      onChange={(e) => setTextMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <Button
                      size="icon"
                      onClick={handleSendMessage}
                      disabled={!textMessage.trim()}
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}

              {/* Start button */}
              {conversation.status === "disconnected" && (
                <Button
                  onClick={handleStartSession}
                  disabled={isConnecting}
                  className="w-full"
                  size="lg"
                >
                  {isConnecting ? "Connecting..." : "Start Conversation"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
