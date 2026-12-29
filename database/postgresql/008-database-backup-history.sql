CREATE TABLE IF NOT EXISTS database_backup_history (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id bigint REFERENCES app_users(id) ON DELETE RESTRICT,
    occurred_at timestamptz NOT NULL DEFAULT now(),
    file_name varchar(260) NOT NULL,
    ip_address varchar(64),
    correlation_id uuid
);

CREATE INDEX IF NOT EXISTS ix_database_backup_history_occurred_at
    ON database_backup_history (occurred_at);
