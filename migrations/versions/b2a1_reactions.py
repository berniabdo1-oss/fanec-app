"""reactions table"""
from alembic import op
import sqlalchemy as sa

revision = "b2a1reactions"
down_revision = "037e482567d7"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    # قاعدة جديدة: الأساس ينشئ الجدول مسبقاً
    if not sa.inspect(bind).has_table("reaction"):
        op.create_table(
            "reaction",
            sa.Column("post_id", sa.Integer, sa.ForeignKey("posts.id"), primary_key=True),
            sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id"), primary_key=True),
            sa.Column("kind", sa.String(10), nullable=False, server_default="like"),
        )
    if sa.inspect(bind).has_table("like"):
        op.execute('''INSERT INTO reaction (post_id, user_id, kind)
            SELECT l.post_id, l.user_id, 'like' FROM "like" l WHERE NOT EXISTS
            (SELECT 1 FROM reaction r WHERE r.post_id = l.post_id AND r.user_id = l.user_id)''')


def downgrade():
    op.drop_table("reaction")
