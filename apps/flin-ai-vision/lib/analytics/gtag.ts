export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || "";

// https://developers.google.com/analytics/devguides/collection/gtagjs/pages
export const pageview = (url: string) => {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("config", GA_TRACKING_ID, {
      page_location: url,
    });
  }
};

// https://developers.google.com/analytics/devguides/collection/gtagjs/events
export const event = (
  action: string,
  {
    event_category,
    event_label,
    value,
    ...customParameters
  }: {
    event_category?: string;
    event_label?: string;
    value?: number;
    [key: string]: unknown;
  },
) => {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", action, {
      event_category,
      event_label,
      value,
      ...customParameters,
    });
  }
};

// 커스텀 이벤트들
export const trackButtonClick = (buttonName: string, location?: string) => {
  event("button_click", {
    event_category: "engagement",
    event_label: buttonName,
    custom_location: location,
  });
};

export const trackPageView = (pageName: string) => {
  event("page_view", {
    event_category: "navigation",
    event_label: pageName,
  });
};

export const trackSignUp = (method: string) => {
  event("sign_up", {
    method,
  });
};

export const trackLogin = (method: string) => {
  event("login", {
    method,
  });
};

export const trackPurchase = (
  transactionId: string,
  value: number,
  currency?: string,
) => {
  event("purchase", {
    transaction_id: transactionId,
    value,
    currency: currency || "KRW",
  });
};

export const trackShare = (contentType: string, itemId: string) => {
  event("share", {
    content_type: contentType,
    item_id: itemId,
  });
};
