"""user media"""
from alembic import op
import sqlalchemy as sa

revision = "c3b2media"
down_revision = "b2a1reactions"
branch_labels = None
depends_on = None


def upgrade():
    if not sa.inspect(op.get_bind()).has_table("user_media"):
        op.create_table(
            "user_media",
            sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id"), primary_key=True),
            sa.Column("avatar", sa.Text),
            sa.Column("cover", sa.Text),
        )


def downgrade():
    op.drop_table("user_media")
