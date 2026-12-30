import os
from datetime import datetime, timezone
from flask import Flask, jsonify, render_template, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

# إعدادات الإنتاج والتطوير عبر متغيرات البيئة
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "fanec-dev-secret-change-in-prod")

database_url = os.environ.get("DATABASE_URL", "sqlite:///fanec.db")
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

app.config["SQLALCHEMY_DATABASE_URI"] = database_url
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

db = SQLAlchemy(app)


class Post(db.Model):
    __tablename__ = "posts"
    id = db.Column(db.Integer, primary_key=True)
    author_name = db.Column(db.String(120), nullable=False)
    content = db.Column(db.Text, nullable=False)
    media_url = db.Column(db.Text, nullable=True)
    visibility = db.Column(db.String(20), default="public", nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self):
        return {
            "id": f"db-{self.id}",
            "author": self.author_name,
            "time": "الآن",
            "groupId": "",
            "visibility": self.visibility,
            "text": self.content,
            "mediaUrl": self.media_url or "",
            "sharedFrom": None,
            "reactions": {"like": 0, "love": 0, "care": 0, "haha": 0, "wow": 0, "sad": 0},
            "userReaction": None,
            "comments": [],
        }


class Message(db.Model):
    __tablename__ = "messages"
    id = db.Column(db.Integer, primary_key=True)
    contact_id = db.Column(db.String(40), nullable=False, index=True)
    sender = db.Column(db.String(20), default="me", nullable=False)
    text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "contactId": self.contact_id,
            "from": self.sender,
            "text": self.text,
        }


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/login")
def login():
    return render_template("login.html")


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "fanec"}), 200


@app.get("/api/posts")
def list_posts():
    rows = Post.query.order_by(Post.id.desc()).all()
    return jsonify({"posts": [r.to_dict() for r in rows]}), 200


@app.post("/api/posts")
def create_post():
    data = request.get_json(silent=True) or {}
    author_name = (data.get("author_name") or "").strip() or "مستخدم fanec"
    content = (data.get("content") or "").strip()
    media_url = (data.get("media_url") or "").strip()
    visibility = (data.get("visibility") or "public").strip()
    if visibility not in ("public", "friends"):
        visibility = "public"

    if not content and not media_url:
        return jsonify({"error": "content or media_url is required"}), 400

    post = Post(
        author_name=author_name,
        content=content or media_url,
        media_url=media_url or None,
        visibility=visibility,
    )
    db.session.add(post)
    db.session.commit()
    return jsonify({"post": post.to_dict()}), 201


@app.get("/api/messages/<contact_id>")
def get_messages(contact_id):
    rows = Message.query.filter_by(contact_id=contact_id).order_by(Message.id.asc()).all()
    return jsonify({"messages": [r.to_dict() for r in rows]}), 200


@app.post("/api/messages/<contact_id>")
def send_message(contact_id):
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "text is required"}), 400

    msg = Message(contact_id=contact_id, sender="me", text=text)
    db.session.add(msg)
    db.session.commit()
    return jsonify({"message": msg.to_dict()}), 201


if __name__ == "__main__":
    is_debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5000"))
    app.run(host=host, port=port, debug=is_debug)
