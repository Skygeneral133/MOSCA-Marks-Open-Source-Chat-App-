-- SQLite
CREATE TABLE IF NOT EXISTS USERS(
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    passwordhash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS CHANNELS(
    channel_id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel_name TEXT NOT NULL UNIQUE,
    channel_admin integer NOT NULL,
    FOREIGN KEY (channel_admin) references users(user_id)
);

CREATE TABLE IF NOT EXISTS CHANNEL_MEMBERS(
    channel_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (channel_id, user_id),
    FOREIGN KEY (channel_id) REFERENCES CHANNELS(channel_id),
    FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

CREATE TABLE IF NOT EXISTS ROOMS(
    parent_channel INTEGER NOT NULL,
    room_id INTEGER PRIMARY KEY AUTOINCREMENT ,
    room_name TEXT NOT NULL,
    UNIQUE(parent_channel, room_name),
    FOREIGN KEY (parent_channel) REFERENCES CHANNELS(channel_id)
);

CREATE TABLE IF NOT EXISTS MESSAGES(
    message_id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER NOT NULL,
    sender INTEGER NOT NULL,
    content TEXT NOT NULL,
    TIMESTAMP INTEGER NOT NULL,
    FOREIGN KEY (sender) REFERENCES USERS(user_id),
    FOREIGN KEY (room_id) REFERENCES ROOMS(room_id)
);

CREATE TABLE IF NOT EXISTS SESSIONS(
    session_id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_token_hash TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    stay_logged INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

