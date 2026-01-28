// import type { UIMessage, JSONValue } from "ai";
// import type { MessageEntity } from "./message.entity";

// DB에서 불러온 코어메시지를 UI메시지(AI SDK Message)로 변환

// 1.Role level parser 'system' | 'user' | 'assistant' | 'data' | 'tool';
// - 현재 스펙상으로는 'user' | 'assistant' | 'tool'; 만 저장

// 2.content.type level parser 'text' | 'tool-call' | 'tool-result'
// - 현재 스펙상으로는 'text' | 'tool-result' 만 저장

// export function convertToUIMessages(
//   messages: Array<MessageEntity>
// ): Array<UIMessage> {
//   return messages.map((message) => ({
//     id: message.id,
//     role: message.role as UIMessage["role"],
//     parts: message.parts as UIMessage["parts"],
//     createdAt: new Date(message.created_at),
//     annotations: message.annotations as JSONValue[],
//     content: "", // Note: content will soon be deprecated in @ai-sdk/react
//   }));
// }
