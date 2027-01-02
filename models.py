from datetime import datetime, timezone
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), unique=True, nullable=False)
    email = db.Column(db.String(200), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    gender = db.Column(db.String(6), nullable=False, default="", server_default="")

    def to_dict(self):
        return {"name": self.name, "email": self.email}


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
    __tablename__ = "user_messages"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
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
