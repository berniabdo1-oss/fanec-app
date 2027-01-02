"""user gender"""
from alembic import op
import sqlalchemy as sa

revision = "d4c3gender"
down_revision = "c3b2media"
branch_labels = None
depends_on = None


def upgrade():
    columns = [c["name"] for c in sa.inspect(op.get_bind()).get_columns("users")]
    if "gender" not in columns:
        op.add_column("users", sa.Column("gender", sa.String(6), nullable=False, server_default=""))


def downgrade():
    op.drop_column("users", "gender")
