-- One review for each reservation: it lives in the same row, so there can never be two
ALTER TABLE reservation_entity
    ADD COLUMN review_rating     SMALLINT CHECK (review_rating BETWEEN 1 AND 5),
    ADD COLUMN review_comment    VARCHAR(500),
    ADD COLUMN review_created_at TIMESTAMPTZ(6),
    ADD CONSTRAINT reservation_entity_review_check CHECK (
        (review_rating IS NULL) = (review_created_at IS NULL)
        AND (review_comment IS NULL OR review_rating IS NOT NULL)
        AND (review_rating IS NULL OR status = 'CONFIRMED'));
