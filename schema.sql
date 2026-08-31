CREATE SCHEMA IF NOT EXISTS fitness;
USE fitness;

CREATE TABLE IF NOT EXISTS workouts (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    category VARCHAR(100),
    difficulty VARCHAR(50),
    duration_minutes INTEGER,
    sets INTEGER,
    reps INTEGER,
    video_url VARCHAR(500),
    thumbnail_url VARCHAR(500),
    favorite BOOLEAN,
    created_at VARCHAR(64),
    updated_at VARCHAR(64)
);
