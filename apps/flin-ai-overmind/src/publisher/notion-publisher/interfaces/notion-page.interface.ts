export interface NotionPageProperties {
  [key: string]: {
    type: string;
    [key: string]: unknown;
  };
}

export interface NotionBlock {
  object: "block";
  type: string;
  [key: string]: unknown;
}

export interface NotionPageResponse {
  id: string;
  url: string;
  created_time: string;
  last_edited_time: string;
  properties: NotionPageProperties;
}
