-- Private calculator history owned by the authenticated Supabase user.
CREATE TABLE IF NOT EXISTS public.calculation_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    expression TEXT NOT NULL CHECK (char_length(expression) BETWEEN 1 AND 300),
    result TEXT NOT NULL CHECK (char_length(result) <= 5000),
    result_latex TEXT,
    approximate TEXT,
    calculator_mode TEXT CHECK (calculator_mode IS NULL OR calculator_mode IN ('radians', 'degrees')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calculation_history_user_created
    ON public.calculation_history (user_id, created_at DESC);

ALTER TABLE public.calculation_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own calculation history" ON public.calculation_history;
CREATE POLICY "Users can view their own calculation history"
    ON public.calculation_history FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own calculation history" ON public.calculation_history;
CREATE POLICY "Users can insert their own calculation history"
    ON public.calculation_history FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own calculation history" ON public.calculation_history;
CREATE POLICY "Users can delete their own calculation history"
    ON public.calculation_history FOR DELETE TO authenticated
    USING (auth.uid() = user_id);

REVOKE ALL ON public.calculation_history FROM anon;
GRANT SELECT, INSERT, DELETE ON public.calculation_history TO authenticated;
