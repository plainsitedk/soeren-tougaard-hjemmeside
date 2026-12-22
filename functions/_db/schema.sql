CREATE TABLE IF NOT EXISTS content (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, live TEXT, draft TEXT, changed TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS versions (id TEXT, rev INTEGER, live TEXT, draft TEXT, changed TEXT, PRIMARY KEY(id,rev));
CREATE TRIGGER IF NOT EXISTS backup BEFORE UPDATE ON content BEGIN
 INSERT INTO versions VALUES (old.id,old.rev,old.live,old.draft,old.changed);
 DELETE FROM versions WHERE id=old.id AND rev<=old.rev-20;
END;
CREATE TABLE IF NOT EXISTS sessions (key TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, total INTEGER NOT NULL, expires INTEGER NOT NULL);
