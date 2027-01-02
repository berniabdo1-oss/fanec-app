import json
import os
import time
import urllib.request
from datetime import datetime, timedelta, timezone

from flask import Blueprint, abort, current_app, g, jsonify, render_template, request
from itsdangerous import BadData, URLSafeTimedSerializer
from werkzeug.security import generate_password_hash

from auth import FAILS, login_required
from models import Post, User, db
from social import Block, Friendship, Share, body, friend_ids, link, visible_post

extras = Blueprint("extras", __name__)
SENT = {}


class Story(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    text = db.Column(db.String(300), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False)


class Report(db.Model):
    __tablename__ = "user_report"
    id = db.Column(db.Integer, primary_key=True)
    reporter_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    target_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    reason = db.Column(db.String(500), nullable=False)


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


@extras.post("/api/posts/<int:pid>/share")
@login_required
def share(pid):
    visible_post(pid)
    earlier = db.session.get(Share, pid)
    original = earlier.original_id if earlier else pid
    post = Post(author_name=g.user.name, content="", visibility="public")
    if (request.get_json(silent=True) or {}).get("visibility") == "friends":
        post.visibility = "friends"
    db.session.add(post)
    db.session.flush()
    db.session.add(Share(post_id=post.id, original_id=original))
    db.session.commit()
    return jsonify({"ok": True})


@extras.route("/api/stories", methods=["GET", "POST"])
@login_required
def stories():
    if request.method == "POST":
        text = body("text", 300)
        if not text:
            abort(400)
        db.session.add(Story(user_id=g.user.id, text=text, created_at=utcnow()))
        db.session.commit()
    rows = db.session.query(Story, User).join(User, User.id == Story.user_id).filter(
        Story.user_id.in_(friend_ids(g.user.id) + [g.user.id]),
        Story.created_at > utcnow() - timedelta(hours=24)).order_by(Story.id.desc())
    return jsonify({"stories": [{"id": s.id, "author": u.name, "text": s.text} for s, u in rows]})


@extras.post("/api/block/<int:uid>")
@login_required
def block(uid):
    if uid == g.user.id or not db.session.get(User, uid):
        abort(404)
    row = db.session.get(Block, (g.user.id, uid))
    if row:
        db.session.delete(row)
    else:
        db.session.add(Block(user_id=g.user.id, blocked_id=uid))
        friendship = link(g.user.id, uid)
        if friendship:
            db.session.delete(friendship)
    db.session.commit()
    return jsonify({"blocked": not row})


@extras.post("/api/report/<int:uid>")
@login_required
def report(uid):
    reason = body("reason", 500)
    if not db.session.get(User, uid) or not reason:
        abort(400)
    db.session.add(Report(reporter_id=g.user.id, target_id=uid, reason=reason))
    db.session.commit()
    return jsonify({"ok": True})


def signer():
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="reset")


@extras.get("/reset")
def reset_page():
    return render_template("reset.html")


@extras.post("/api/forgot")
def forgot():
    key, sender = os.environ.get("BREVO_API_KEY"), os.environ.get("MAIL_FROM")
    if not key or not sender:
        return jsonify({"error": "خدمة البريد غير مفعلة بعد"}), 503
    if not request.is_json:
        abort(415)
    email = body("email", 200).lower()
    user = User.query.filter_by(email=email).first()
    if user and time.time() - SENT.get(email, 0) > 120:
        SENT[email] = time.time()
        # الرابط من إعدادات الخادم لا من ترويسة الطلب
        base = os.environ.get("RENDER_EXTERNAL_URL", "http://127.0.0.1:5000")
        token = signer().dumps([user.id, user.password_hash[-16:]])
        message = {"sender": {"email": sender, "name": "fanec"}, "to": [{"email": email}],
                   "subject": "استعادة كلمة المرور",
                   "textContent": f"افتح الرابط خلال 30 دقيقة:\n{base}/reset#{token}"}
        req = urllib.request.Request("https://api.brevo.com/v3/smtp/email", json.dumps(message).encode(),
                                     {"api-key": key, "Content-Type": "application/json"})
        try:
            urllib.request.urlopen(req, timeout=10).close()
        except OSError:
            current_app.logger.exception("mail failed")
    return jsonify({"message": "إن كان البريد مسجلاً فسيصلك رابط"})


@extras.post("/api/reset")
def reset():
    if not request.is_json:
        abort(415)
    password = str((request.get_json(silent=True) or {}).get("password") or "")
    try:
        uid, tail = signer().loads(body("token", 500), max_age=1800)
    except (BadData, ValueError):
        uid, tail = 0, ""
    user = db.session.get(User, uid)
    if not user or user.password_hash[-16:] != tail or len(password) < 8:
        return jsonify({"error": "الرابط منتهٍ أو كلمة المرور أقصر من 8 أحرف"}), 400
    user.password_hash = generate_password_hash(password)
    db.session.commit()
    FAILS.pop(user.email, None)
    FAILS.pop(user.name.lower(), None)
    return jsonify({"message": "تم التغيير، يمكنك تسجيل الدخول"})
