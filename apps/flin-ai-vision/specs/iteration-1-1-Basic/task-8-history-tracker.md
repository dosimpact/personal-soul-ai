
- [ ] 세션 id 남기는게 가능?  

CREATE TABLE change_history (
    id SERIAL PRIMARY KEY,
    table_name TEXT NOT NULL,
    change_type TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    old_data JSONB,
    new_data JSONB,
    changed_at TIMESTAMPTZ DEFAULT NOW(),
    user_id TEXT -- 변경을 수행한 사용자 ID
);

---
CREATE OR REPLACE FUNCTION log_changes() RETURNS TRIGGER AS $$
DECLARE
    current_user_id TEXT;
BEGIN
    -- 세션 변수에서 사용자 ID를 가져옵니다.
    SELECT current_setting('app.current_user_id', true) INTO current_user_id;

    IF (TG_OP = 'INSERT') THEN
        INSERT INTO change_history(table_name, change_type, new_data, user_id)
        VALUES (TG_TABLE_NAME, TG_OP, row_to_json(NEW), current_user_id);
        RETURN NEW;
    ELSIF (TG_OP = 'UPDATE') THEN
        INSERT INTO change_history(table_name, change_type, old_data, new_data, user_id)
        VALUES (TG_TABLE_NAME, TG_OP, row_to_json(OLD), row_to_json(NEW), current_user_id);
        RETURN NEW;
    ELSIF (TG_OP = 'DELETE') THEN
        INSERT INTO change_history(table_name, change_type, old_data, user_id)
        VALUES (TG_TABLE_NAME, TG_OP, row_to_json(OLD), current_user_id);
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

