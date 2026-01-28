import type { Database } from "./supabase.flin";

export type CurationEntity = Database["public"]["Tables"]["curation"]["Row"];

export type CurationEntityInsert =
  Database["public"]["Tables"]["curation"]["Insert"];

export type CurationEntityUpdate =
  Database["public"]["Tables"]["curation"]["Update"];

export type ProfilesEntity = Database["public"]["Tables"]["profiles"]["Row"];

export type ProfilesEntityInsert =
  Database["public"]["Tables"]["profiles"]["Insert"];

export type ProfilesEntityUpdate =
  Database["public"]["Tables"]["profiles"]["Update"];

export type SummaryHistoryEntity =
  Database["public"]["Tables"]["summary_history"]["Row"];

export type SummaryHistoryEntityInsert =
  Database["public"]["Tables"]["summary_history"]["Insert"];

export type SummaryHistoryEntityUpdate =
  Database["public"]["Tables"]["summary_history"]["Update"];

export type VoteEntity = Database["public"]["Tables"]["vote"]["Row"];

export type VoteEntityInsert = Database["public"]["Tables"]["vote"]["Insert"];

export type VoteEntityUpdate = Database["public"]["Tables"]["vote"]["Update"];
