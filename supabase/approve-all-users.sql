-- Run this in Supabase SQL Editor to approve all existing users
-- who are stuck on is_approved = false
UPDATE public.user_profiles
SET is_approved = true
WHERE is_approved = false OR is_approved IS NULL;

-- Confirm
SELECT COUNT(*) as total_users,
       SUM(CASE WHEN is_approved = true THEN 1 ELSE 0 END) as approved
FROM public.user_profiles;
