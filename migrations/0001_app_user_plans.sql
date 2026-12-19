CREATE TABLE IF NOT EXISTS app_user_plans (
  user_id text PRIMARY KEY,
  document jsonb NOT NULL,
  version bigint NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS app_user_plans_updated_at_idx ON app_user_plans (updated_at);
