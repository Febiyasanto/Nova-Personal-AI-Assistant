
import os
import re
from datetime import datetime, timezone

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from flask_sqlalchemy import SQLAlchemy
from openai import OpenAI

load_dotenv()

app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "change-this-secret-key")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///nova.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


class Chat(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    role = db.Column(db.String(20), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))


def get_ai_response(message):
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        return (
            "Nova is running in demo mode because an OpenAI API key "
            "has not been configured. Add your API key to the .env file "
            "to enable AI-powered replies."
        )

    try:
        client = OpenAI(api_key=api_key)
        response = client.responses.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
            instructions=(
                "You are Nova, a friendly, helpful personal AI assistant. "
                "Give clear, accurate and beginner-friendly answers."
            ),
            input=message
        )
        return response.output_text
    except Exception:
        app.logger.exception("OpenAI request failed")
        return "I couldn't connect to the AI service. Please check your API settings and try again."


def local_summarize(content):
    """Create a simple extractive summary without an external AI API."""
    sentences = [
        sentence.strip()
        for sentence in re.split(r"(?<=[.!?])\s+", content.strip())
        if sentence.strip()
    ]

    if not sentences:
        return content[:500]

    if len(sentences) <= 3:
        selected = sentences
    else:
        selected = sentences[:3]

    return "\n".join("• " + sentence for sentence in selected)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/health")
def health():
    return jsonify({"success": True, "message": "Nova API is running!"})


@app.route("/api/chat", methods=["GET", "POST", "DELETE"])
def chat():
    if request.method == "GET":
        messages = Chat.query.order_by(Chat.id.asc()).all()
        return jsonify([
            {
                "id": item.id,
                "role": item.role,
                "message": item.message
            }
            for item in messages
        ])

    if request.method == "DELETE":
        Chat.query.delete()
        db.session.commit()
        return jsonify({"success": True, "message": "Chat history cleared."})

    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"success": False, "error": "Message cannot be empty."}), 400

    if len(message) > 10000:
        return jsonify({"success": False, "error": "Message is too long."}), 400

    db.session.add(Chat(role="user", message=message))
    answer = get_ai_response(message)
    db.session.add(Chat(role="assistant", message=answer))
    db.session.commit()

    return jsonify({"success": True, "reply": answer})


@app.route("/api/notes", methods=["GET", "POST"])
def notes():
    if request.method == "GET":
        items = Note.query.order_by(Note.id.desc()).all()
        return jsonify([
            {"id": item.id, "title": item.title, "content": item.content}
            for item in items
        ])

    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    content = data.get("content", "").strip()

    if not title or not content:
        return jsonify({"success": False, "error": "Title and content are required."}), 400

    if len(title) > 150 or len(content) > 10000:
        return jsonify({"success": False, "error": "Note is too long."}), 400

    note = Note(title=title, content=content)
    db.session.add(note)
    db.session.commit()

    return jsonify({"success": True, "id": note.id})


@app.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    note = db.session.get(Note, note_id)

    if not note:
        return jsonify({"success": False, "error": "Note not found."}), 404

    db.session.delete(note)
    db.session.commit()
    return jsonify({"success": True})


@app.route("/api/tasks", methods=["GET", "POST"])
def tasks():
    if request.method == "GET":
        items = Task.query.order_by(Task.id.desc()).all()
        return jsonify([
            {"id": item.id, "title": item.title, "completed": item.completed}
            for item in items
        ])

    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()

    if not title:
        return jsonify({"success": False, "error": "Task title is required."}), 400

    if len(title) > 200:
        return jsonify({"success": False, "error": "Task title is too long."}), 400

    task = Task(title=title)
    db.session.add(task)
    db.session.commit()

    return jsonify({"success": True, "id": task.id})


@app.route("/api/tasks/<int:task_id>", methods=["PATCH", "DELETE"])
def manage_task(task_id):
    task = db.session.get(Task, task_id)

    if not task:
        return jsonify({"success": False, "error": "Task not found."}), 404

    if request.method == "DELETE":
        db.session.delete(task)
        db.session.commit()
        return jsonify({"success": True})

    data = request.get_json(silent=True) or {}
    completed = data.get("completed")

    if not isinstance(completed, bool):
        return jsonify({"success": False, "error": "A boolean completed value is required."}), 400

    task.completed = completed
    db.session.commit()
    return jsonify({"success": True, "completed": task.completed})


@app.route("/api/summary", methods=["POST"])
def summarize():
    data = request.get_json(silent=True) or {}
    content = data.get("text", "").strip()

    if not content:
        return jsonify({"success": False, "error": "Please enter text to summarize."}), 400

    if len(content) > 20000:
        return jsonify({"success": False, "error": "Text is too long."}), 400

    if not os.getenv("OPENAI_API_KEY"):
        summary = local_summarize(content)
        return jsonify({
            "success": True,
            "summary": summary,
            "mode": "local"
        })

    prompt = "Summarize the following text into clear bullet points:\n\n" + content
    return jsonify({
        "success": True,
        "summary": get_ai_response(prompt),
        "mode": "ai"
    })


@app.errorhandler(404)
def not_found(error):
    if request.path.startswith("/api/"):
        return jsonify({"success": False, "error": "API endpoint not found."}), 404
    return "Page not found", 404


with app.app_context():
    db.create_all()


if __name__ == "__main__":
    app.run(debug=True)
