# Database Design

Supabase PostgreSQL hosts the application database. Supabase Auth owns credentials and identities; MathX does not store passwords in application tables.

## Authentication foundation

The migration `backend/migrations/202611220001_profiles.sql` creates `public.profiles`, keyed to `auth.users.id` with cascading deletion. RLS permits authenticated users to select their own profile and update only `full_name`; anonymous access and cross-user access are denied. An `auth.users` insert trigger creates the profile using `raw_user_meta_data.full_name`. The trigger is an atomic part of signup: a trigger failure rolls back Auth user creation, so signup reports an error rather than leaving an account without a profile. Review the migration and run it once in the Supabase SQL Editor before accepting signups.

## Calculator history

`backend/migrations/202612060001_calculation_history.sql` creates `public.calculation_history`. Rows are keyed to `auth.users(id)` and cascade on account deletion. RLS permits authenticated users to select, insert, and delete rows only when `user_id = auth.uid()`; anonymous access is revoked. The frontend uses its normal Supabase browser client and never uses a service-role key.

Before enabling persistent history, inspect and apply this migration manually in the Supabase SQL Editor. Do not run it through the application. The frontend reports when history cannot load because the migration may not yet be present. The repository does not claim that the hosted migration has been applied or that hosted RLS has been verified.

### Manual SQL Editor steps

1. Open the project's Supabase Dashboard and choose **SQL Editor**.
2. Open `backend/migrations/202612060001_calculation_history.sql` locally and review its statements.
3. Paste the complete migration into a new SQL query and run it.
4. In **Table Editor**, confirm `calculation_history` exists and RLS is enabled.
5. In **Authentication → Policies**, confirm the select, insert, and delete policies are attached to `public.calculation_history`.
6. With two dedicated test accounts, confirm each can read/delete its own rows and cannot read or insert for the other account. Do not test against production user data.
