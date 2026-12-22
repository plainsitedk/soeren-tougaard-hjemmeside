CREATE TABLE IF NOT EXISTS releases (
 number INTEGER PRIMARY KEY,
 created TEXT NOT NULL,
 restored INTEGER,
 snapshot TEXT NOT NULL
);
