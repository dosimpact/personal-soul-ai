"use client";

import { type UIMessage, useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";

export type MyUIMessage = UIMessage<
  never, // metadata type
  {
    weather: {
      city: string;
      weather?: string;
      status: "loading" | "success";
    };
    notification: {
      message: string;
      level: "info" | "warning" | "error";
    };
  } // data parts type
>;

export default function Chat() {
  const [input, setInput] = useState("");

  const { messages, sendMessage } = useChat<MyUIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/yt-summary/custom-data",
    }),
    onData: (dataPart) => {
      // Handle transient notifications
      if (dataPart.type === "data-notification") {
        console.log("Notification:", dataPart.data.message);
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage({ text: input });
    setInput("");
  };

  return (
    <>
      {messages?.map((message) => (
        <div key={message.id}>
          {message.role === "user" ? "User: " : "AI: "}

          {/* Render weather data */}
          {message.parts
            .filter((part) => part.type === "data-weather")
            .map((part, index) => (
              <span key={index} className="weather-update">
                {part.data.status === "loading" ? (
                  <>Getting weather for {part.data.city}...</>
                ) : (
                  <>
                    Weather in {part.data.city}: {part.data.weather}
                  </>
                )}
              </span>
            ))}

          {/* Render text content */}
          {message.parts
            .filter((part) => part.type === "text")
            .map((part, index) => (
              <div key={index}>{part.text}</div>
            ))}
        </div>
      ))}

      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about the weather..."
        />
        <button type="submit">Send</button>
      </form>
    </>
  );
}
