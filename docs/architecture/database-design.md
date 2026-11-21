# Database Design

Supabase PostgreSQL hosts the application database. Supabase Auth owns credentials and identities; MathX does not store passwords in application tables.

## Authentication foundation

The migration `backend/migrations/202611220001_profiles.sql` creates `public.profiles`, keyed to `auth.users.id` with cascading deletion. RLS permits authenticated users to select their own profile and update only `full_name`; anonymous access and cross-user access are denied. An `auth.users` insert trigger creates the profile using `raw_user_meta_data.full_name`. The trigger is an atomic part of signup: a trigger failure rolls back Auth user creation, so signup reports an error rather than leaving an account without a profile. Review the migration and run it once in the Supabase SQL Editor before accepting signups.
