import time
from functools import wraps
from flask import Blueprint, g, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash
from models import User, db

auth = Blueprint("auth", __name__, url_prefix="/api")


def current_user():
    uid = session.get("user_id")
    return db.session.get(User, uid) if uid else None


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        g.user = current_user()
        if not g.user:
            return jsonify({"error": "يجب تسجيل الدخول"}), 401
        if request.method == "POST" and not request.is_json:
            return jsonify({"error": "JSON required"}), 415
        return view(*args, **kwargs)
    return wrapped


def start_session(user, status=200):
    session.clear()
    session["user_id"] = user.id
    return jsonify({"user": user.to_dict()}), status


@auth.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name") or "").strip()
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")
    if not name or "@" in name or len(name) > 120 or "@" not in email or len(email) > 200:
        return jsonify({"error": "تحقق من الاسم والبريد الإلكتروني"}), 400
    gender = data.get("gender")
    if gender not in ("male", "female"):
        return jsonify({"error": "حدد الجنس: ذكر أو أنثى"}), 400
    if len(password) < 8:
        return jsonify({"error": "كلمة المرور 8 أحرف على الأقل"}), 400
    if User.query.filter((User.name == name) | (User.email == email)).first():
        return jsonify({"error": "الاسم أو البريد مستخدم"}), 409
    user = User(name=name, email=email, gender=gender, password_hash=generate_password_hash(password))
    db.session.add(user)
    db.session.commit()
    return start_session(user, 201)


FAILS = {}  # محاولات خاطئة لكل حساب (في ذاكرة الخادم)


@auth.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    ident = str(data.get("identifier") or "").strip()
    key, now = ident.lower(), time.time()
    recent = [t for t in FAILS.get(key, []) if now - t < 900]
    if len(recent) >= 8:
        return jsonify({"error": "محاولات كثيرة، أعد المحاولة بعد 15 دقيقة"}), 429
    user = User.query.filter((User.email == ident.lower()) | (User.name == ident)).first()
    if not user or not check_password_hash(user.password_hash, str(data.get("password") or "")):
        FAILS[key] = recent + [now]
        return jsonify({"error": "بيانات الدخول غير صحيحة"}), 401
    FAILS.pop(key, None)
    return start_session(user)


@auth.post("/me/password")
@login_required
def change_password():
    data = request.get_json(silent=True) or {}
    new = str(data.get("new") or "")
    if not check_password_hash(g.user.password_hash, str(data.get("current") or "")):
        return jsonify({"error": "كلمة المرور الحالية غير صحيحة"}), 400
    if len(new) < 8:
        return jsonify({"error": "كلمة المرور الجديدة 8 أحرف على الأقل"}), 400
    g.user.password_hash = generate_password_hash(new)
    db.session.commit()
    return jsonify({"ok": True})


@auth.post("/logout")
def logout():
    session.clear()
    return jsonify({"ok": True})
