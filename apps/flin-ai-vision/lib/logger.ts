export const LOG_TYPE = {
  // Admin Action
  ACTION_VERIFY_ADMIN_ERROR: "ACTION_VERIFY_ADMIN_ERROR",

  // AI Action
  ACTION_GENERATE_TITLE_ERROR: "ACTION_GENERATE_TITLE_ERROR",

  // Auth Action
  ACTION_GET_USER_PROFILE_ERROR: "ACTION_GET_USER_PROFILE_ERROR",
  ACTION_VERIFY_AUTH_ERROR: "ACTION_VERIFY_AUTH_ERROR",

  // Chat Action
  ACTION_GET_CHAT_LIST_ERROR: "ACTION_GET_CHAT_LIST_ERROR",
  ACTION_GET_CHAT_ERROR: "ACTION_GET_CHAT_ERROR",
  ACTION_SAVE_CHAT_ERROR: "ACTION_SAVE_CHAT_ERROR",
  ACTION_DELETE_CHAT_ERROR: "ACTION_DELETE_CHAT_ERROR",
  ACTION_GET_MESSAGE_LIST_ERROR: "ACTION_GET_MESSAGE_LIST_ERROR",
  ACTION_SAVE_MESSAGE_ERROR: "ACTION_SAVE_MESSAGE_ERROR",
  ACTION_SAVE_MESSAGES_ERROR: "ACTION_SAVE_MESSAGES_ERROR",
  ACTION_GET_VOTE_LIST_ERROR: "ACTION_GET_VOTE_LIST_ERROR",
  ACTION_UPSERT_VOTE_ERROR: "ACTION_UPSERT_VOTE_ERROR",

  // Rating Action
  ACTION_UPSERT_RATING_ERROR: "ACTION_UPSERT_RATING_ERROR",

  // AI Agent Action
  ACTION_GET_AI_AGENT_ERROR: "ACTION_GET_AI_AGENT_ERROR",

  // Topic Action
  ACTION_GET_TOPIC_BY_ID_ERROR: "ACTION_GET_TOPIC_BY_ID_ERROR",

  // Yt Summary Action
  ACTION_GET_YT_SUMMARY_BY_ID_ERROR: "ACTION_GET_YT_SUMMARY_BY_ID_ERROR",

  // Router
  ROUTE_CHAT_MESSAGE_SAVE_ERROR: "ROUTE_CHAT_MESSAGE_SAVE_ERROR",
} as const;

export type LogType = (typeof LOG_TYPE)[keyof typeof LOG_TYPE];

// 확장된 로거 (나중에 Sentry로 대체 예정)
export const logger = {
  info: (message: string, context?: Record<string, unknown>) => {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`);
    if (context) {
      console.log("[Context]:", context);
    }
  },

  warn: (message: string, context?: Record<string, unknown>) => {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`);
    if (context) {
      console.warn("[Context]:", context);
    }
  },

  error: (message: string, context?: Record<string, unknown>) => {
    console.error(`[ERROR] ${new Date().toISOString()}: ${message}`);
    if (context) {
      console.error("[Context]:", context);
    }
  },
};
