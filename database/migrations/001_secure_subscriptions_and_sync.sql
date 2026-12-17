-- =============================================================
-- SimpleDo: Migracao 001 - Assinaturas Seguras, Trial no Servidor & Sync
-- Execute este script no SQL Editor do projeto Supabase.
-- =============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------
-- 1. EXTENDER TABELA public.profiles
-- -------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trial_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS plan_id VARCHAR(20),
  ADD COLUMN IF NOT EXISTS subscription_activated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS square_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS square_payment_id TEXT;

UPDATE public.profiles
SET trial_started_at = COALESCE(created_at, NOW())
WHERE trial_started_at IS NULL;

ALTER TABLE public.profiles
  ALTER COLUMN trial_started_at SET DEFAULT NOW(),
  ALTER COLUMN trial_started_at SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_email_lower
  ON public.profiles (lower(email));

CREATE INDEX IF NOT EXISTS idx_profiles_square_customer_id
  ON public.profiles (square_customer_id);

-- -------------------------------------------------------------
-- 2. ENDURECER RLS E PRIVILEGIOS EM public.profiles
--    Usuarios autenticados podem APENAS ler o proprio perfil.
--    Alteracoes de assinatura ocorrem somente via service_role / RPCs seguras.
-- -------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN
    SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', r.policyname);
  END LOOP;
END $$;

CREATE POLICY "Ler próprio perfil"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;

-- -------------------------------------------------------------
-- 3. TABELA public.user_app_state (Sincronizacao de planos/leitura)
--    Armazena apenas estado de leitura (nunca dados comerciais/billing).
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_app_state (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_app_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Gerenciar proprio estado de leitura" ON public.user_app_state;
CREATE POLICY "Gerenciar proprio estado de leitura"
  ON public.user_app_state
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

REVOKE ALL ON public.user_app_state FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_app_state TO authenticated;

-- -------------------------------------------------------------
-- 4. TABELA public.square_payments (Idempotencia & auditoria Square)
--    Acessivel apenas via service_role e funcoes SECURITY DEFINER.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.square_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  square_payment_id TEXT UNIQUE NOT NULL,
  square_order_id TEXT,
  square_customer_id TEXT,
  event_type TEXT NOT NULL,
  buyer_email TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  plan_id VARCHAR(20),
  amount_jpy INT,
  currency VARCHAR(10),
  status VARCHAR(30) NOT NULL DEFAULT 'processed',
  raw_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.square_payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.square_payments FROM anon, authenticated;

CREATE INDEX IF NOT EXISTS idx_square_payments_buyer_email
  ON public.square_payments (lower(buyer_email));

-- -------------------------------------------------------------
-- 5. FUNCOES SECURITY DEFINER (search_path travado em public)
-- -------------------------------------------------------------

-- Helper interno: calcula data de expiracao por plano
CREATE OR REPLACE FUNCTION public.compute_plan_expiration(
  p_plan_id VARCHAR,
  p_base_time TIMESTAMPTZ DEFAULT NOW()
)
RETURNS TIMESTAMPTZ
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN p_plan_id = 'lifetime' THEN NULL
    WHEN p_plan_id = 'annual' THEN p_base_time + INTERVAL '370 days'
    WHEN p_plan_id = 'monthly' THEN p_base_time + INTERVAL '32 days'
    ELSE p_base_time + INTERVAL '32 days'
  END;
$$;

REVOKE ALL ON FUNCTION public.compute_plan_expiration(VARCHAR, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;

-- Trigger automatica ao criar usuario no Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_unmatched RECORD;
  v_expires_at TIMESTAMPTZ;
BEGIN
  INSERT INTO public.profiles (id, email, full_name, trial_started_at)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    COALESCE(new.created_at, NOW())
  )
  ON CONFLICT (id) DO NOTHING;

  -- Se o usuario pagou na Square antes de criar a conta com o mesmo e-mail, aplica automaticamente
  IF new.email IS NOT NULL AND trim(new.email) <> '' THEN
    SELECT *
    INTO v_unmatched
    FROM public.square_payments
    WHERE status = 'unmatched'
      AND buyer_email IS NOT NULL
      AND lower(trim(buyer_email)) = lower(trim(new.email))
    ORDER BY created_at DESC
    LIMIT 1;

    IF FOUND THEN
      v_expires_at := public.compute_plan_expiration(v_unmatched.plan_id, NOW());

      UPDATE public.profiles
      SET subscription_status = 'premium',
          plan_id = v_unmatched.plan_id,
          subscription_activated_at = NOW(),
          subscription_expires_at = v_expires_at,
          square_customer_id = COALESCE(v_unmatched.square_customer_id, square_customer_id),
          square_payment_id = v_unmatched.square_payment_id,
          updated_at = NOW()
      WHERE id = new.id;

      UPDATE public.square_payments
      SET status = 'applied',
          user_id = new.id,
          updated_at = NOW()
      WHERE id = v_unmatched.id;
    END IF;
  END IF;

  RETURN new;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- RPC chamada pelo usuario autenticado para garantir perfil e resgatar pagamentos pendentes
CREATE OR REPLACE FUNCTION public.ensure_my_profile()
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_auth_user RECORD;
  v_profile public.profiles;
  v_unmatched RECORD;
  v_expires_at TIMESTAMPTZ;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT id, email, raw_user_meta_data, created_at
  INTO v_auth_user
  FROM auth.users
  WHERE id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Auth user not found';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, trial_started_at)
  VALUES (
    v_auth_user.id,
    v_auth_user.email,
    v_auth_user.raw_user_meta_data->>'full_name',
    COALESCE(v_auth_user.created_at, NOW())
  )
  ON CONFLICT (id) DO UPDATE
  SET email = COALESCE(public.profiles.email, EXCLUDED.email),
      full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name),
      trial_started_at = COALESCE(public.profiles.trial_started_at, EXCLUDED.trial_started_at);

  SELECT * INTO v_profile
  FROM public.profiles
  WHERE id = v_uid;

  -- Resgata pagamento Square pendente por e-mail caso o perfil nao seja Vitalicio ativo
  IF v_auth_user.email IS NOT NULL
     AND trim(v_auth_user.email) <> ''
     AND NOT (v_profile.subscription_status = 'premium' AND v_profile.plan_id = 'lifetime') THEN
    SELECT *
    INTO v_unmatched
    FROM public.square_payments
    WHERE status = 'unmatched'
      AND buyer_email IS NOT NULL
      AND lower(trim(buyer_email)) = lower(trim(v_auth_user.email))
    ORDER BY created_at DESC
    LIMIT 1;

    IF FOUND THEN
      v_expires_at := public.compute_plan_expiration(v_unmatched.plan_id, NOW());

      UPDATE public.profiles
      SET subscription_status = 'premium',
          plan_id = v_unmatched.plan_id,
          subscription_activated_at = NOW(),
          subscription_expires_at = v_expires_at,
          square_customer_id = COALESCE(v_unmatched.square_customer_id, square_customer_id),
          square_payment_id = v_unmatched.square_payment_id,
          updated_at = NOW()
      WHERE id = v_uid
      RETURNING * INTO v_profile;

      UPDATE public.square_payments
      SET status = 'applied',
          user_id = v_uid,
          updated_at = NOW()
      WHERE id = v_unmatched.id;
    END IF;
  END IF;

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_my_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_profile() TO authenticated;

-- RPC server-side chamada pelo webhook Square (service_role apenas)
CREATE OR REPLACE FUNCTION public.apply_square_payment(
  p_square_payment_id TEXT,
  p_square_order_id TEXT DEFAULT NULL,
  p_square_customer_id TEXT DEFAULT NULL,
  p_event_type TEXT DEFAULT 'payment.updated',
  p_buyer_email TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_plan_id VARCHAR DEFAULT NULL,
  p_amount_jpy INT DEFAULT NULL,
  p_currency VARCHAR DEFAULT 'JPY',
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_raw_payload JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing RECORD;
  v_target_user_id UUID;
  v_auth_user RECORD;
  v_current_profile RECORD;
  v_effective_plan VARCHAR(20);
  v_effective_expires TIMESTAMPTZ;
BEGIN
  IF p_square_payment_id IS NULL OR trim(p_square_payment_id) = '' THEN
    RAISE EXCEPTION 'p_square_payment_id is required';
  END IF;

  SELECT status, user_id
  INTO v_existing
  FROM public.square_payments
  WHERE square_payment_id = p_square_payment_id;

  IF FOUND AND v_existing.status = 'applied' THEN
    RETURN jsonb_build_object(
      'status', 'duplicate',
      'user_id', v_existing.user_id,
      'square_payment_id', p_square_payment_id
    );
  END IF;

  -- Resolve usuario por ID explicito ou por e-mail
  IF p_user_id IS NOT NULL THEN
    SELECT id INTO v_target_user_id FROM public.profiles WHERE id = p_user_id;
    IF v_target_user_id IS NULL THEN
      SELECT id, email, raw_user_meta_data, created_at
      INTO v_auth_user
      FROM auth.users
      WHERE id = p_user_id;

      IF FOUND THEN
        INSERT INTO public.profiles (id, email, full_name, trial_started_at)
        VALUES (
          v_auth_user.id,
          v_auth_user.email,
          v_auth_user.raw_user_meta_data->>'full_name',
          COALESCE(v_auth_user.created_at, NOW())
        )
        ON CONFLICT (id) DO NOTHING;
        v_target_user_id := v_auth_user.id;
      END IF;
    END IF;
  END IF;

  IF v_target_user_id IS NULL AND p_buyer_email IS NOT NULL AND trim(p_buyer_email) <> '' THEN
    SELECT id
    INTO v_target_user_id
    FROM public.profiles
    WHERE email IS NOT NULL
      AND lower(trim(email)) = lower(trim(p_buyer_email))
    LIMIT 1;

    IF v_target_user_id IS NULL THEN
      SELECT id, email, raw_user_meta_data, created_at
      INTO v_auth_user
      FROM auth.users
      WHERE email IS NOT NULL
        AND lower(trim(email)) = lower(trim(p_buyer_email))
      LIMIT 1;

      IF FOUND THEN
        INSERT INTO public.profiles (id, email, full_name, trial_started_at)
        VALUES (
          v_auth_user.id,
          v_auth_user.email,
          v_auth_user.raw_user_meta_data->>'full_name',
          COALESCE(v_auth_user.created_at, NOW())
        )
        ON CONFLICT (id) DO NOTHING;
        v_target_user_id := v_auth_user.id;
      END IF;
    END IF;
  END IF;

  IF v_target_user_id IS NOT NULL THEN
    SELECT subscription_status, plan_id
    INTO v_current_profile
    FROM public.profiles
    WHERE id = v_target_user_id;

    -- Preserva plano Vitalicio caso ja esteja ativo
    IF v_current_profile.subscription_status = 'premium' AND v_current_profile.plan_id = 'lifetime' THEN
      v_effective_plan := 'lifetime';
      v_effective_expires := NULL;
    ELSE
      v_effective_plan := COALESCE(p_plan_id, 'monthly');
      IF v_effective_plan = 'lifetime' THEN
        v_effective_expires := NULL;
      ELSE
        v_effective_expires := COALESCE(p_expires_at, public.compute_plan_expiration(v_effective_plan, NOW()));
      END IF;

      UPDATE public.profiles
      SET subscription_status = 'premium',
          plan_id = v_effective_plan,
          subscription_activated_at = NOW(),
          subscription_expires_at = v_effective_expires,
          square_customer_id = COALESCE(p_square_customer_id, square_customer_id),
          square_payment_id = p_square_payment_id,
          updated_at = NOW()
      WHERE id = v_target_user_id;
    END IF;

    INSERT INTO public.square_payments (
      square_payment_id,
      square_order_id,
      square_customer_id,
      event_type,
      buyer_email,
      user_id,
      plan_id,
      amount_jpy,
      currency,
      status,
      raw_payload,
      updated_at
    )
    VALUES (
      p_square_payment_id,
      p_square_order_id,
      p_square_customer_id,
      p_event_type,
      p_buyer_email,
      v_target_user_id,
      COALESCE(p_plan_id, v_effective_plan),
      p_amount_jpy,
      p_currency,
      'applied',
      p_raw_payload,
      NOW()
    )
    ON CONFLICT (square_payment_id) DO UPDATE
    SET status = 'applied',
        user_id = EXCLUDED.user_id,
        square_order_id = COALESCE(EXCLUDED.square_order_id, public.square_payments.square_order_id),
        square_customer_id = COALESCE(EXCLUDED.square_customer_id, public.square_payments.square_customer_id),
        buyer_email = COALESCE(EXCLUDED.buyer_email, public.square_payments.buyer_email),
        plan_id = COALESCE(EXCLUDED.plan_id, public.square_payments.plan_id),
        raw_payload = COALESCE(EXCLUDED.raw_payload, public.square_payments.raw_payload),
        updated_at = NOW();

    RETURN jsonb_build_object(
      'status', 'applied',
      'user_id', v_target_user_id,
      'plan_id', v_effective_plan,
      'square_payment_id', p_square_payment_id
    );
  END IF;

  -- Nenhuma conta encontrada ainda: salva como unmatched para vincular no futuro cadastro
  INSERT INTO public.square_payments (
    square_payment_id,
    square_order_id,
    square_customer_id,
    event_type,
    buyer_email,
    user_id,
    plan_id,
    amount_jpy,
    currency,
    status,
    raw_payload,
    updated_at
  )
  VALUES (
    p_square_payment_id,
    p_square_order_id,
    p_square_customer_id,
    p_event_type,
    p_buyer_email,
    NULL,
    p_plan_id,
    p_amount_jpy,
    p_currency,
    'unmatched',
    p_raw_payload,
    NOW()
  )
  ON CONFLICT (square_payment_id) DO UPDATE
  SET status = 'unmatched',
      square_order_id = COALESCE(EXCLUDED.square_order_id, public.square_payments.square_order_id),
      square_customer_id = COALESCE(EXCLUDED.square_customer_id, public.square_payments.square_customer_id),
      buyer_email = COALESCE(EXCLUDED.buyer_email, public.square_payments.buyer_email),
      plan_id = COALESCE(EXCLUDED.plan_id, public.square_payments.plan_id),
      raw_payload = COALESCE(EXCLUDED.raw_payload, public.square_payments.raw_payload),
      updated_at = NOW();

  RETURN jsonb_build_object(
    'status', 'unmatched',
    'buyer_email', p_buyer_email,
    'plan_id', p_plan_id,
    'square_payment_id', p_square_payment_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.apply_square_payment(TEXT, TEXT, TEXT, TEXT, TEXT, UUID, VARCHAR, INT, VARCHAR, TIMESTAMPTZ, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_square_payment(TEXT, TEXT, TEXT, TEXT, TEXT, UUID, VARCHAR, INT, VARCHAR, TIMESTAMPTZ, JSONB) TO service_role;

-- RPC server-side para revogar assinatura em caso de reembolso ou cancelamento (service_role apenas)
CREATE OR REPLACE FUNCTION public.revoke_square_payment(
  p_square_payment_id TEXT DEFAULT NULL,
  p_square_customer_id TEXT DEFAULT NULL,
  p_reason TEXT DEFAULT 'refunded'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT := 0;
BEGIN
  IF p_square_payment_id IS NOT NULL AND trim(p_square_payment_id) <> '' THEN
    UPDATE public.square_payments
    SET status = COALESCE(NULLIF(trim(p_reason), ''), 'refunded'),
        updated_at = NOW()
    WHERE square_payment_id = p_square_payment_id;

    UPDATE public.profiles
    SET subscription_status = 'canceled',
        updated_at = NOW()
    WHERE square_payment_id = p_square_payment_id;

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN jsonb_build_object(
      'status', 'revoked_by_payment',
      'square_payment_id', p_square_payment_id,
      'updated_profiles', v_count
    );
  END IF;

  IF p_square_customer_id IS NOT NULL AND trim(p_square_customer_id) <> '' THEN
    UPDATE public.profiles
    SET subscription_status = 'canceled',
        updated_at = NOW()
    WHERE square_customer_id = p_square_customer_id
      AND plan_id IS DISTINCT FROM 'lifetime';

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN jsonb_build_object(
      'status', 'revoked_by_customer',
      'square_customer_id', p_square_customer_id,
      'updated_profiles', v_count
    );
  END IF;

  RETURN jsonb_build_object('status', 'ignored');
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_square_payment(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_square_payment(TEXT, TEXT, TEXT) TO service_role;
