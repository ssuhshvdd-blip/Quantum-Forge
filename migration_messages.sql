-- Bu fayli YALNIZ artiq deploy edilmis (schema.sql-i evvelce ise salmis) layihelerde
-- D1 konsoluna yapisdir. Yeni deploy edenler bunu ayrica ise salmasin — o mesajlar
-- cedveli artiq yenilenmis schema.sql-in icindedir.

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  sender TEXT NOT NULL CHECK (sender IN ('user','admin')),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  read_by_admin INTEGER NOT NULL DEFAULT 0,
  read_by_user INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_messages_username ON messages(username);
