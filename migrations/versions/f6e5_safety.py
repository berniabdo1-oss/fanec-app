"""stories, shares, blocks, reports"""
from alembic import op
from flask import current_app

revision = "f6e5safety"
down_revision = "e5d4replies"
branch_labels = None
depends_on = None


def upgrade():
    tables = current_app.extensions["migrate"].db.metadata.tables
    for name in ("story", "post_share", "user_block", "user_report"):
        tables[name].create(bind=op.get_bind(), checkfirst=True)


def downgrade():
    pass
