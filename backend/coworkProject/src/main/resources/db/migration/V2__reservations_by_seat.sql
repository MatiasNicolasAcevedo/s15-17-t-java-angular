-- Money without rounding errors
ALTER TABLE workspace_entity ALTER COLUMN price_per_hour TYPE NUMERIC(12, 2);

-- A reservation keeps the price it was made with, has a code for the pass and is cancelled, not deleted.
-- The old API ignored most rules and no screen used it, so its rows are test data.
DELETE FROM reservation_entity;
ALTER TABLE reservation_entity
    DROP COLUMN price,
    ADD COLUMN code         VARCHAR(6)     NOT NULL UNIQUE,
    ADD COLUMN hourly_price NUMERIC(12, 2) NOT NULL,
    ADD COLUMN total        NUMERIC(14, 2) NOT NULL,
    ADD COLUMN status       VARCHAR(255)   NOT NULL CHECK (status IN ('CONFIRMED', 'CANCELLED')),
    ADD COLUMN created_at   TIMESTAMPTZ(6) NOT NULL,
    ALTER COLUMN workspace_id SET NOT NULL,
    ALTER COLUMN user_id      SET NOT NULL,
    ALTER COLUMN start_time   SET NOT NULL,
    ALTER COLUMN end_time     SET NOT NULL,
    ADD CONSTRAINT reservation_entity_people_check CHECK (number_of_people > 0),
    ADD CONSTRAINT reservation_entity_time_check CHECK (start_time < end_time);
