-- Search without minding accents
CREATE EXTENSION IF NOT EXISTS unaccent;

-- The login compares emails with upper()
DROP INDEX user_entity_email_key;
CREATE UNIQUE INDEX user_entity_email_key ON user_entity (upper(email));

ALTER TABLE workspace_entity RENAME COLUMN id_workspace TO id;
ALTER TABLE workspace_entity RENAME COLUMN workspace_name TO name;
ALTER TABLE workspace_entity RENAME COLUMN price_per_hour TO hourly_price;
ALTER TABLE workspace_entity ADD COLUMN city VARCHAR(60);
UPDATE workspace_entity SET
    city         = 'Sin ciudad',
    name         = left(coalesce(name, 'Sin nombre'), 80),
    address      = left(coalesce(address, ''), 120),
    description  = coalesce(description, ''),
    opening_time = coalesce(opening_time, '08:00'),
    closing_time = coalesce(closing_time, '18:00');
ALTER TABLE workspace_entity
    ALTER COLUMN city         SET NOT NULL,
    ALTER COLUMN name         TYPE VARCHAR(80),
    ALTER COLUMN name         SET NOT NULL,
    ALTER COLUMN address      TYPE VARCHAR(120),
    ALTER COLUMN address      SET NOT NULL,
    ALTER COLUMN description  TYPE VARCHAR(1000),
    ALTER COLUMN description  SET NOT NULL,
    ALTER COLUMN opening_time SET NOT NULL,
    ALTER COLUMN closing_time SET NOT NULL;

CREATE TABLE workspace_open_day (
    workspace_id BIGINT NOT NULL REFERENCES workspace_entity ON DELETE CASCADE,
    day          VARCHAR(9) NOT NULL CHECK (day IN
        ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')),
    PRIMARY KEY (workspace_id, day)
);
INSERT INTO workspace_open_day SELECT DISTINCT workspace_entity_id_workspace, open_days
    FROM workspace_entity_open_days WHERE open_days IS NOT NULL;
DROP TABLE workspace_entity_open_days;

-- One ordered list of images: the first one is the cover
CREATE TABLE workspace_image (
    workspace_id BIGINT NOT NULL REFERENCES workspace_entity ON DELETE CASCADE,
    position     INTEGER NOT NULL,
    url          VARCHAR(500) NOT NULL,
    PRIMARY KEY (workspace_id, position)
);
INSERT INTO workspace_image SELECT id, 0, main_image FROM workspace_entity WHERE main_image IS NOT NULL;
INSERT INTO workspace_image
    SELECT workspace_entity_id_workspace,
           row_number() OVER (PARTITION BY workspace_entity_id_workspace ORDER BY ctid),
           workspace_images
    FROM workspace_entity_workspace_images WHERE workspace_images IS NOT NULL;
-- Without a cover, the list still has to start at 0
UPDATE workspace_image i SET position = position - 1
    WHERE NOT EXISTS (SELECT 1 FROM workspace_image c WHERE c.workspace_id = i.workspace_id AND c.position = 0);
ALTER TABLE workspace_entity DROP COLUMN main_image;
DROP TABLE workspace_entity_workspace_images;

-- The amenities are a fixed list that the app knows how to draw
DROP TABLE workspaces_qualities;
DROP TABLE qualities_entity;
CREATE TABLE workspace_amenity (
    workspace_id BIGINT NOT NULL REFERENCES workspace_entity ON DELETE CASCADE,
    amenity      VARCHAR(30) NOT NULL,
    PRIMARY KEY (workspace_id, amenity)
);
