-- A hidden workspace is not offered any more, but its reservations stay
ALTER TABLE workspace_entity ADD COLUMN hidden boolean NOT NULL DEFAULT false;
