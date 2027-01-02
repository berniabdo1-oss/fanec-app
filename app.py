import os
from flask_migrate import Migrate
from flask import Flask, g, jsonify, redirect, render_template, request

from auth import auth, current_user, login_required
from models import Message, Post, db
from extras import extras
from social import enrich, social, visible_posts

app = Flask(__name__)

# إعدادات الإنتاج والتطوير عبر متغيرات البيئة
is_production = bool(os.environ.get("DATABASE_URL"))
if is_production and not os.environ.get("SECRET_KEY"):
    raise RuntimeError("SECRET_KEY is required in production")
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "fanec-dev-only")

database_url = os.environ.get("DATABASE_URL", "sqlite:///fanec.db")
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

app.config["SQLALCHEMY_DATABASE_URI"] = database_url
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = is_production

db.init_app(app)
app.register_blueprint(auth)
app.register_blueprint(social)
app.register_blueprint(extras)
Migrate(app, db)


@app.context_processor
def theme():
    user = current_user()
    return {"theme": "theme-male" if user and user.gender == "male" else ""}


@app.route("/")
def index():
    if not current_user():
        return redirect("/login")
    return render_template("index.html")


@app.route("/login")
def login():
    return render_template("login.html")


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "fanec"}), 200


@app.get("/api/posts")
@login_required
def list_posts():
    before = request.args.get("before", type=int)
    limit = max(1, min(request.args.get("limit", 20, type=int), 50))
    query = visible_posts()
    if before:
        query = query.filter(Post.id < before)
    rows = query.order_by(Post.id.desc()).limit(limit).all()
    return jsonify({"posts": enrich([r.to_dict() for r in rows])}), 200


@app.post("/api/posts")
@login_required
def create_post():
    data = request.get_json(silent=True) or {}
    content = (data.get("content") or "").strip()
    media_url = (data.get("media_url") or "").strip()
    visibility = (data.get("visibility") or "public").strip()
    if visibility not in ("public", "friends"):
        visibility = "public"

    if not content and not media_url:
        return jsonify({"error": "content or media_url is required"}), 400

    post = Post(
        author_name=g.user.name,
        content=content,
        media_url=media_url or None,
        visibility=visibility,
    )
    db.session.add(post)
    db.session.commit()
    return jsonify({"post": post.to_dict()}), 201


@app.get("/api/messages/<contact_id>")
@login_required
def get_messages(contact_id):
    rows = Message.query.filter_by(user_id=g.user.id, contact_id=contact_id).order_by(Message.id.asc()).all()
    return jsonify({"messages": [r.to_dict() for r in rows]}), 200


@app.post("/api/messages/<contact_id>")
@login_required
def send_message(contact_id):
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "text is required"}), 400

    msg = Message(user_id=g.user.id, contact_id=contact_id, sender="me", text=text)
    db.session.add(msg)
    db.session.commit()
    return jsonify({"message": msg.to_dict()}), 201


if __name__ == "__main__":
    is_debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5000"))
    app.run(host=host, port=port, debug=is_debug)
