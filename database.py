import uuid
from datetime import datetime, timezone

import harperdb


class WorkoutRepository:
    def __init__(self, settings):
        self.schema = settings.harper_schema
        self.table = settings.harper_table
        self.db = harperdb.HarperDB(
            url=settings.harper_url,
            username=settings.harper_username,
            password=settings.harper_password,
        )

    @staticmethod
    def _normalize(row):
        if not row:
            return None
        row = dict(row)
        row["id"] = str(row.get("id", ""))
        return row

    def list_workouts(self):
        rows = self.db.sql(
            f"SELECT * FROM {self.schema}.{self.table} "
            "ORDER BY created_at DESC"
        )
        return [self._normalize(row) for row in rows]

    def get_workout(self, workout_id):
        rows = self.db.search_by_id(
            self.schema,
            self.table,
            [str(workout_id)],
        )
        return self._normalize(rows[0]) if rows else None

    def create_workout(self, payload):
        title = str(payload.get("title", "")).strip()
        if not title:
            raise ValueError("title is required")

        workout = {
            "id": str(uuid.uuid4()),
            "title": title,
            "description": str(payload.get("description", "")).strip(),
            "category": str(payload.get("category", "General")).strip() or "General",
            "difficulty": str(payload.get("difficulty", "Beginner")).strip() or "Beginner",
            "duration_minutes": int(payload.get("duration_minutes") or 0),
            "sets": int(payload.get("sets") or 0),
            "reps": int(payload.get("reps") or 0),
            "video_url": str(payload.get("video_url", "")).strip(),
            "thumbnail_url": str(payload.get("thumbnail_url", "")).strip(),
            "favorite": bool(payload.get("favorite", True)),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        self.db.insert(self.schema, self.table, [workout])
        return workout

    def update_workout(self, workout_id, payload):
        existing = self.get_workout(workout_id)
        if not existing:
            return None

        allowed = {
            "title",
            "description",
            "category",
            "difficulty",
            "duration_minutes",
            "sets",
            "reps",
            "video_url",
            "thumbnail_url",
            "favorite",
        }
        for key in allowed:
            if key in payload:
                existing[key] = payload[key]

        if not str(existing.get("title", "")).strip():
            raise ValueError("title is required")

        existing["updated_at"] = datetime.now(timezone.utc).isoformat()
        self.db.update(self.schema, self.table, [existing])
        return existing

    def delete_workout(self, workout_id):
        existing = self.get_workout(workout_id)
        if not existing:
            return False
        self.db.delete(self.schema, self.table, [str(workout_id)])
        return True
