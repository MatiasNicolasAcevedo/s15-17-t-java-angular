-- Uploaded pictures live here instead of in an outside service
CREATE TABLE image_entity (
    id           UUID PRIMARY KEY,
    content_type VARCHAR(30) NOT NULL,
    content      BYTEA       NOT NULL
);
