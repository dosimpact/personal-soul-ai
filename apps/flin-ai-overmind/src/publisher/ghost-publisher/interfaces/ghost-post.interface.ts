export interface GhostPostProperties {
  [key: string]: unknown;
}

export interface GhostPost {
  id: string;
  uuid: string;
  title: string;
  slug: string;
  html: string;
  plaintext: string;
  feature_image?: string;
  featured: boolean;
  status: string;
  visibility: string;
  created_at: string;
  updated_at: string;
  published_at: string;
  custom_excerpt?: string;
  codeinjection_head?: string;
  codeinjection_foot?: string;
  custom_template?: string;
  canonical_url?: string;
  tags: GhostTag[];
  authors: GhostAuthor[];
  primary_author: GhostAuthor;
  primary_tag?: GhostTag;
  url: string;
  excerpt: string;
  reading_time: number;
  access: boolean;
  comments: boolean;
  meta_title?: string;
  meta_description?: string;
  og_image?: string;
  og_title?: string;
  og_description?: string;
  twitter_image?: string;
  twitter_title?: string;
  twitter_description?: string;
}

export interface GhostTag {
  id: string;
  name: string;
  slug: string;
  description?: string;
  feature_image?: string;
  visibility: string;
  meta_title?: string;
  meta_description?: string;
  url: string;
}

export interface GhostAuthor {
  id: string;
  name: string;
  slug: string;
  email: string;
  profile_image?: string;
  cover_image?: string;
  bio?: string;
  website?: string;
  location?: string;
  facebook?: string;
  twitter?: string;
  meta_title?: string;
  meta_description?: string;
  url: string;
}

export interface GhostPostResponse {
  posts: GhostPost[];
}

export interface GhostPostCreateRequest {
  posts: [
    {
      title: string;
      html: string;
      status?: string;
      tags?: string[];
      feature_image?: string;
      custom_excerpt?: string;
      meta_title?: string;
      meta_description?: string;
    },
  ];
}
