-- Set schema to public
SET search_path TO public;

-- Create profile_status enum type if not exists
DO $$ BEGIN
    CREATE TYPE profile_status AS ENUM ('deleted', 'suspended');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Add marketing_terms column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS marketing_terms JSONB DEFAULT '{}'::jsonb;

-- Add status column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS status profile_status;

-- Change job column type from TEXT to JSONB
-- First, convert existing TEXT values to JSONB array
DO $$
BEGIN
    -- If there are existing TEXT values, convert them to JSONB array format
    UPDATE public.profiles
    SET job = to_jsonb(ARRAY[job])
    WHERE job IS NOT NULL 
    AND job != ''
    AND job::jsonb IS NULL;  -- Only if it's not already JSONB
END $$;

-- Now change the column type
ALTER TABLE public.profiles 
ALTER COLUMN job TYPE JSONB USING job::jsonb;

-- Add index for status column
CREATE INDEX IF NOT EXISTS idx_profiles_status 
ON public.profiles (status)
WHERE status IS NOT NULL;

-- Add comment for marketing_terms
COMMENT ON COLUMN public.profiles.marketing_terms IS '마케팅 약관 동의 정보 (JSONB, 예: {"email": true, "sms": false})';
COMMENT ON COLUMN public.profiles.status IS '프로필 상태 (deleted: 탈퇴됨, suspended: 정지됨)';
COMMENT ON COLUMN public.profiles.job IS '직업 목록 (JSONB 배열, 예: ["개발", "엔지니어링"])';
