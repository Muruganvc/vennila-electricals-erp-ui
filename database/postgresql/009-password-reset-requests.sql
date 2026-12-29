CREATE TABLE IF NOT EXISTS password_reset_requests (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
    requested_at timestamptz NOT NULL DEFAULT now(),
    status varchar(24) NOT NULL DEFAULT 'Pending',
    handled_at timestamptz,
    handled_by bigint REFERENCES app_users(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS ix_password_reset_requests_status_requested_at
    ON password_reset_requests (status, requested_at);
