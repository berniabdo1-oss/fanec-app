from flask_migrate import upgrade
from werkzeug.security import generate_password_hash
from app import app
from models import User, db

with app.app_context():
    if app.config["SESSION_COOKIE_SECURE"]:
        raise SystemExit("seed is for local testing only")
    upgrade()
    for name, email in (("سارة", "sara@test.local"), ("كريم", "karim@test.local")):
        if not User.query.filter_by(email=email).first():
            db.session.add(User(name=name, email=email, password_hash=generate_password_hash("fanec-test")))
    db.session.commit()
    print("جاهز: sara@test.local و karim@test.local — كلمة المرور fanec-test")
