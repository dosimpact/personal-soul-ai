import type { CoreMessage, CoreToolMessage, Message, UIMessage } from "ai";
import type { MessageEntity } from "./supabase/utils/message/message.entity";
import type { Json } from "./supabase/types/supabase";

/**
 * UI 메시지를 정리하는 함수
 * @param messages - 정리할 메시지 배열
 * @returns 정리된 메시지 배열
 */
export function sanitizeUIMessages(messages: Array<Message>): Array<Message> {
  // tool invocations은 call -> partial-call -> result 순으로 state가 변한다.
  // 저장된 메시지 중 result 상태만 보여준다.
  const messagesBySanitizedToolInvocations = messages.map((message) => {
    if (message.role !== "assistant") return message;

    if (!message.toolInvocations) return message;
    const toolResultIds: Array<string> = [];

    for (const toolInvocation of message.toolInvocations) {
      if (toolInvocation.state === "result") {
        toolResultIds.push(toolInvocation.toolCallId);
      }
    }

    const sanitizedToolInvocations = message.toolInvocations.filter(
      (toolInvocation) =>
        toolInvocation.state === "result" ||
        toolResultIds.includes(toolInvocation.toolCallId)
    );

    return {
      ...message,
      toolInvocations: sanitizedToolInvocations,
    };
  });

  // 내용이 있거나 tool 호출이 있는 메시지만 필터링하여 반환
  return messagesBySanitizedToolInvocations.filter(
    (message) =>
      message.content.length > 0 ||
      (message.toolInvocations && message.toolInvocations.length > 0)
  );
}

export function getMessageIdFromAnnotations(message: Message) {
  if (!message.annotations) return message.id;

  const [annotation] = message.annotations;
  if (!annotation) return message.id;

  // @ts-expect-error messageIdFromServer is not defined in MessageAnnotation
  return annotation.messageIdFromServer;
}

export function getMostRecentUserMessage(messages: Array<UIMessage>) {
  const userMessages = messages.filter((message) => message.role === "user");
  return userMessages.at(-1);
}

function _deserializeMessageContent(content: Json) {
  if (content === null) return "";

  if (typeof content === "string") {
    return JSON.parse(content);
  }

  return content;
}

function _deserializeMessage(messages: Array<MessageEntity>): Array<Message> {
  // DB 꺼내와서 파싱하기 위함
  return messages.reduce((chatMessages: Array<Message>, message) => {
    const parsedContent = _deserializeMessageContent(message.content);

    chatMessages.push({
      id: message.id,
      role: message.role as Message["role"],
      content: parsedContent,
    });

    return chatMessages;
  }, []);
}

// 코어 메시지를 DB에 저장하기 위한 직렬화 함수
// TODO Tool 호출 시 호출 결과가 추가되는 경우 처리 필요
export function serializeMessageContent(content: CoreMessage["content"]) {
  // DB저장하기위해 문자열 변경
  return JSON.stringify(content);
}

function _addToolMessageToChat({
  toolMessage,
  messages,
}: {
  toolMessage: CoreToolMessage;
  messages: Array<Message>;
}): Array<Message> {
  return messages.map((message) => {
    if (message.toolInvocations) {
      return {
        ...message,
        toolInvocations: message.toolInvocations.map((toolInvocation) => {
          const toolResult = toolMessage.content.find(
            (tool) => tool.toolCallId === toolInvocation.toolCallId
          );

          if (toolResult) {
            return {
              ...toolInvocation,
              state: "result",
              result: toolResult.result,
            };
          }

          return toolInvocation;
        }),
      };
    }

    return message;
  });
}

export function getTrailingMessageId({
  messages,
}: {
  messages: Array<Message>;
}): string | null {
  const trailingMessage = messages.at(-1);

  if (!trailingMessage) return null;

  return trailingMessage.id;
}

/**
 * UIMessage에서 content만 추출하는 함수
 * role이 user이고 type이 text인 content만 추출
 * @param messages - UIMessage 배열
 * @returns 추출된 텍스트 배열
 */
export function extractUserTextMessages(
  messages: Array<UIMessage>
): Array<string> {
  return messages
    .filter((message) => message.role === "user")
    .map((message) => {
      return message.parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("");
    })
    .filter((text) => text.length > 0);
}

/*
[
  {
    id: '',
    metadata: undefined,
    role: 'assistant',
    parts: [
      { type: 'step-start' },
      {
        type: 'reasoning',
        text: '',
        providerMetadata: {
          openai: {
            itemId: 'rs_05edd1ddc424354300690742d606088196949a92d72b8f5fa6',
            reasoningEncryptedContent: null
          }
        },
        state: 'done'
      },
      {
        type: 'text',
        text: '- 투자 트레이딩의 핵심은 단기 **도파민** 자극에 흔들리지 않고 **지연된 보상**과 **절제**를 통해 장기 수익으로 이어지게 하는 것인데, 이를 위해서는 **환경 관리**와 숫자에 대한 꾸준한 학습, 그리고 **확률적 우위**를 길러야 해요.',
        providerMetadata: {
          openai: {
            itemId: 'msg_05edd1ddc424354300690742dcb1608196ad1585a2477a9385'
          }
        },
        state: 'done'
      }
    ]
  }
]
*/
export function extractCompletionTextMessages(
  messages: Array<UIMessage>
): string {
  return messages
    .filter((message) => message.role === "assistant")
    .map((message) => {
      return message.parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("");
    })
    .filter((text) => text.length > 0)
    .join("\n");
}
