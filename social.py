import base64
from urllib.parse import quote

from flask import Blueprint, Response, abort, g, jsonify, render_template, request, redirect

from auth import current_user, login_required
from models import Message, Post, User, db

social = Blueprint("social", __name__)


class Profile(db.Model):
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)
    bio = db.Column(db.String(300), default="")
    avatar_url = db.Column(db.String(500), default="")


class Friendship(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    accepted = db.Column(db.Boolean, default=False, nullable=False)


class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("posts.id"), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    text = db.Column(db.String(1000), nullable=False)
    parent_id = db.Column(db.Integer)


KINDS = ("like", "love", "care", "haha", "wow", "sad")


class Reaction(db.Model):
    post_id = db.Column(db.Integer, db.ForeignKey("posts.id"), primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)
    kind = db.Column(db.String(10), nullable=False, default="like")


def enrich(posts):
    """يضيف التفاعلات والتعليقات المحفوظة إلى منشورات الواجهة"""
    ids = {int(str(p["id"]).replace("db-", "")): p for p in posts}
    for p in posts:
        p["reactions"] = dict.fromkeys(KINDS, 0)
        p["userReaction"], p["comments"] = None, []
    for r in Reaction.query.filter(Reaction.post_id.in_(ids)):
        ids[r.post_id]["reactions"][r.kind] += 1
        if r.user_id == g.user.id:
            ids[r.post_id]["userReaction"] = r.kind
    rows = db.session.query(Comment, User).join(User, User.id == Comment.user_id).filter(
        Comment.post_id.in_(ids)).order_by(Comment.id)
    top, hidden = {}, hidden_ids(g.user.id)
    for c, u in rows:
        if u.id in hidden:
            continue
        item = {"id": f"dbc-{c.id}", "author": u.name, "text": c.text, "replies": []}
        if c.parent_id in top:
            top[c.parent_id]["replies"].append(item)
        else:
            top[c.id] = item
            ids[c.post_id]["comments"].append(item)
    for s in Share.query.filter(Share.post_id.in_(ids)):
        original = visible_posts().filter(Post.id == s.original_id).first()
        shared = ids[s.post_id]
        shared["sharedFrom"] = {"author": original.author_name, "text": original.content} if original \
            else {"author": "fanec", "text": "المنشور الأصلي غير متاح"}
        if original:
            shared["mediaUrl"] = original.to_dict()["mediaUrl"]
    have = dict(db.session.query(User.name, db.func.length(Media.avatar)).join(
        Media, Media.user_id == User.id).filter(Media.avatar != ""))
    for p in posts:
        for item in [p, *p["comments"]]:
            name = item["author"]
            item["avatar"] = f"/api/users/{quote(name, safe='')}/avatar?v={have[name]}" if name in have else ""
    return posts


class Media(db.Model):
    __tablename__ = "user_media"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)
    avatar = db.Column(db.Text, default="")
    cover = db.Column(db.Text, default="")


def profile_data(uid):
    p, m = db.session.get(Profile, uid), db.session.get(Media, uid)
    return {"bio": p.bio if p else "", "avatar": m.avatar or "" if m else "",
            "cover": m.cover or "" if m else ""}


@social.route("/api/me/profile", methods=["GET", "POST"])
@login_required
def my_profile():
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        images = {k: str(data[k] or "") for k in ("avatar", "cover") if k in data}
        for v in images.values():
            if v and (not v.startswith("data:image/jpeg;base64,") or len(v) > 600_000):
                return jsonify({"error": "صورة غير صالحة أو كبيرة"}), 400
        if "bio" in data:
            p = db.session.get(Profile, g.user.id) or Profile(user_id=g.user.id)
            p.bio = str(data["bio"] or "").strip()[:300]
            db.session.add(p)
        if images:
            m = db.session.get(Media, g.user.id) or Media(user_id=g.user.id)
            for k, v in images.items():
                setattr(m, k, v)
            db.session.add(m)
        if data.get("gender") in ("male", "female"):
            g.user.gender = data["gender"]
        db.session.commit()
    return jsonify({**profile_data(g.user.id), "gender": g.user.gender})


@social.get("/api/users/<path:name>/avatar")
@login_required
def user_avatar(name):
    u = User.query.filter_by(name=name).first_or_404()
    m = db.session.get(Media, u.id)
    if not m or not m.avatar:
        abort(404)
    return Response(base64.b64decode(m.avatar.split(",", 1)[1]), mimetype="image/jpeg")


@social.get("/api/users/<path:name>")
@login_required
def user_page(name):
    u = User.query.filter_by(name=name).first_or_404()
    if db.session.get(Block, (u.id, g.user.id)):
        abort(404)
    f = link(g.user.id, u.id)
    status = "none" if not f else "friend" if f.accepted else "sent" if f.sender_id == g.user.id else "incoming"
    rows = visible_posts().filter(Post.author_name == u.name).order_by(Post.id.desc()).limit(30)
    if db.session.get(Block, (g.user.id, u.id)):
        status = "blocked"
    return jsonify({"id": u.id, "name": u.name, "status": status,
                    "posts": enrich([p.to_dict() for p in rows]), **profile_data(u.id)})


class Block(db.Model):
    __tablename__ = "user_block"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)
    blocked_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)


class Share(db.Model):
    __tablename__ = "post_share"
    post_id = db.Column(db.Integer, db.ForeignKey("posts.id"), primary_key=True)
    original_id = db.Column(db.Integer, db.ForeignKey("posts.id"), nullable=False)


def hidden_ids(uid):
    rows = Block.query.filter((Block.user_id == uid) | (Block.blocked_id == uid))
    return {r.blocked_id if r.user_id == uid else r.user_id for r in rows}


def link(a, b):
    return Friendship.query.filter(
        ((Friendship.sender_id == a) & (Friendship.receiver_id == b))
        | ((Friendship.sender_id == b) & (Friendship.receiver_id == a))).first()


def friend_ids(uid):
    rows = Friendship.query.filter(Friendship.accepted,
        (Friendship.sender_id == uid) | (Friendship.receiver_id == uid))
    return [r.receiver_id if r.sender_id == uid else r.sender_id for r in rows]


def visible_posts():
    names = [u.name for u in User.query.filter(User.id.in_(friend_ids(g.user.id) + [g.user.id]))]
    hidden = [u.name for u in User.query.filter(User.id.in_(hidden_ids(g.user.id)))]
    return Post.query.filter((Post.visibility == "public") | Post.author_name.in_(names),
                             Post.author_name.notin_(hidden))


def visible_post(pid):
    return visible_posts().filter(Post.id == pid).first() or abort(404)


def body(key, limit):
    return str((request.get_json(silent=True) or {}).get(key) or "").strip()[:limit]


@social.get("/social")
def page():
    return render_template("social.html") if current_user() else redirect("/login")


@social.get("/api/state")
@login_required
def state():
    me = g.user.id
    mine = db.session.get(Profile, me)
    people = []
    blockers = {r.user_id for r in Block.query.filter_by(blocked_id=me)}
    for u in User.query.filter(User.id != me, User.id.notin_(blockers)).limit(100):
        f, p = link(me, u.id), db.session.get(Profile, u.id)
        status = "none" if not f else "friend" if f.accepted else "sent" if f.sender_id == me else "incoming"
        if db.session.get(Block, (me, u.id)):
            status = "blocked"
        people.append({"id": u.id, "name": u.name, "status": status, "bio": p.bio if p else ""})
    posts = []
    for p in visible_posts().order_by(Post.id.desc()).limit(30):
        rows = db.session.query(Comment, User).join(User, User.id == Comment.user_id).filter(
            Comment.post_id == p.id).order_by(Comment.id)
        posts.append({"id": p.id, "author": p.author_name, "text": p.content,
                      "likes": Reaction.query.filter_by(post_id=p.id).count(),
                      "liked": db.session.get(Reaction, (p.id, me)) is not None,
                      "comments": [{"author": u.name, "text": c.text} for c, u in rows]})
    return jsonify({"me": {"name": g.user.name, "bio": mine.bio if mine else "",
                           "avatar": mine.avatar_url if mine else ""},
                    "people": people, "posts": posts})


@social.post("/api/profile")
@login_required
def save_profile():
    avatar = body("avatar", 500)
    if avatar and not avatar.startswith("https://"):
        return jsonify({"error": "رابط الصورة يجب أن يبدأ بـ https://"}), 400
    p = db.session.get(Profile, g.user.id) or Profile(user_id=g.user.id)
    p.bio, p.avatar_url = body("bio", 300), avatar
    db.session.add(p)
    db.session.commit()
    return jsonify({"ok": True})


@social.post("/api/friends/<int:uid>")
@login_required
def friend(uid):
    if uid == g.user.id or not db.session.get(User, uid):
        abort(404)
    if uid in hidden_ids(g.user.id):
        abort(403)
    f = link(g.user.id, uid)
    if not f:
        db.session.add(Friendship(sender_id=g.user.id, receiver_id=uid))
    elif f.receiver_id == g.user.id:
        f.accepted = True
    db.session.commit()
    return jsonify({"ok": True})


@social.post("/api/posts/<int:pid>/like")
@login_required
def like(pid):
    visible_post(pid)
    row = db.session.get(Reaction, (pid, g.user.id))
    db.session.delete(row) if row else db.session.add(Reaction(post_id=pid, user_id=g.user.id))
    db.session.commit()
    return jsonify({"ok": True})


@social.post("/api/posts/<int:pid>/react")
@login_required
def react(pid):
    visible_post(pid)
    kind = body("kind", 10)
    if kind and kind not in KINDS:
        abort(400)
    row = db.session.get(Reaction, (pid, g.user.id))
    if not kind:
        if row:
            db.session.delete(row)
    elif row:
        row.kind = kind
    else:
        db.session.add(Reaction(post_id=pid, user_id=g.user.id, kind=kind))
    db.session.commit()
    return jsonify({"ok": True})


@social.post("/api/posts/<int:pid>/comments")
@login_required
def comment(pid):
    visible_post(pid)
    text = body("text", 1000)
    if not text:
        abort(400)
    parent = (request.get_json(silent=True) or {}).get("parent")
    if parent is not None:
        row = db.session.get(Comment, int(parent)) if str(parent).isdigit() else None
        if not row or row.post_id != pid or row.parent_id:
            abort(400)
        parent = row.id
    db.session.add(Comment(post_id=pid, user_id=g.user.id, text=text, parent_id=parent))
    db.session.commit()
    return jsonify({"ok": True})


@social.route("/api/chat/<int:uid>", methods=["GET", "POST"])
@login_required
def chat(uid):
    if uid not in friend_ids(g.user.id):
        abort(403)
    if request.method == "POST":
        text = body("text", 2000)
        if not text:
            abort(400)
        db.session.add(Message(user_id=g.user.id, contact_id=f"u{uid}", text=text))
        db.session.commit()
    rows = Message.query.filter(
        ((Message.user_id == g.user.id) & (Message.contact_id == f"u{uid}"))
        | ((Message.user_id == uid) & (Message.contact_id == f"u{g.user.id}"))
    ).order_by(Message.id.desc()).limit(100).all()
    return jsonify({"messages": [{"mine": m.user_id == g.user.id, "text": m.text} for m in rows[::-1]]})


@social.post("/api/comments/<int:cid>")
@login_required
def edit_comment(cid):
    c = db.session.get(Comment, cid) or abort(404)
    text = body("text", 1000)
    if c.user_id != g.user.id or not text:
        abort(403)
    c.text = text
    db.session.commit()
    return jsonify({"ok": True})


@social.post("/api/comments/<int:cid>/delete")
@login_required
def delete_comment(cid):
    c = db.session.get(Comment, cid) or abort(404)
    post = visible_post(c.post_id)
    if g.user.id != c.user_id and post.author_name != g.user.name:
        abort(403)
    Comment.query.filter_by(parent_id=c.id).delete()
    db.session.delete(c)
    db.session.commit()
    return jsonify({"ok": True})


@social.get("/api/notifications")
@login_required
def notifications():
    me = g.user
    items = [{"id": f"f{f.id}", "text": f"أرسل لك {u.name} طلب صداقة"} for f, u in
             db.session.query(Friendship, User).join(User, User.id == Friendship.sender_id)
             .filter(Friendship.receiver_id == me.id, Friendship.accepted.is_(False))]
    mine = [p.id for p in Post.query.filter_by(author_name=me.name)]
    for c, u in (db.session.query(Comment, User).join(User, User.id == Comment.user_id)
                 .filter(Comment.post_id.in_(mine), Comment.user_id != me.id)
                 .order_by(Comment.id.desc()).limit(20)):
        items.append({"id": f"c{c.id}", "text": f"علّق {u.name} على منشورك: {c.text[:60]}"})
    for r, u in (db.session.query(Reaction, User).join(User, User.id == Reaction.user_id)
                 .filter(Reaction.post_id.in_(mine), Reaction.user_id != me.id).limit(20)):
        items.append({"id": f"r{r.post_id}-{r.user_id}", "text": f"تفاعل {u.name} مع منشورك"})
    return jsonify({"notifications": items})
