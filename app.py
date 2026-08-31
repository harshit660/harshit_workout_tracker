from flask import Flask, jsonify, render_template, request
from config import settings
from database import WorkoutRepository
from youtube import get_youtube_info

app = Flask(__name__)
repo = WorkoutRepository(settings)


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/workouts")
def list_workouts():
    try:
        return jsonify(repo.list_workouts())
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/workouts/<workout_id>")
def get_workout(workout_id):
    try:
        workout = repo.get_workout(workout_id)
        if workout is None:
            return jsonify({"error": "Workout not found"}), 404
        return jsonify(workout)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.post("/api/workouts")
def create_workout():
    payload = request.get_json(silent=True) or {}
    try:
        workout = repo.create_workout(payload)
        return jsonify(workout), 201
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.put("/api/workouts/<workout_id>")
def update_workout(workout_id):
    payload = request.get_json(silent=True) or {}
    try:
        workout = repo.update_workout(workout_id, payload)
        if workout is None:
            return jsonify({"error": "Workout not found"}), 404
        return jsonify(workout)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.delete("/api/workouts/<workout_id>")
def delete_workout(workout_id):
    try:
        deleted = repo.delete_workout(workout_id)
        if not deleted:
            return jsonify({"error": "Workout not found"}), 404
        return jsonify({"message": "Workout deleted"}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.post("/api/youtube")
def youtube_info():
    payload = request.get_json(silent=True) or {}
    url = str(payload.get("url", "")).strip()
    if not url:
        return jsonify({"error": "YouTube URL is required"}), 400

    info = get_youtube_info(url)
    if not info:
        return jsonify({"error": "Could not read that YouTube URL"}), 400
    return jsonify(info)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=settings.app_port, debug=True)
