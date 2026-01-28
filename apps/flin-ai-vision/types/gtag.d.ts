declare global {
  interface Window {
    gtag: (
      command: "config" | "event" | "js" | "set",
      targetId: string,
      config?: {
        page_location?: string;
        page_title?: string;
        page_path?: string;
        event_category?: string;
        event_label?: string;
        value?: number;
        currency?: string;
        transaction_id?: string;
        method?: string;
        content_type?: string;
        item_id?: string;
        custom_location?: string;
        [key: string]: unknown;
      },
    ) => void;
    dataLayer: unknown[];
  }
}

export {};
