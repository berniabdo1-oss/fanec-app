"""comment replies"""
from alembic import op
import sqlalchemy as sa

revision = "e5d4replies"
down_revision = "d4c3gender"
branch_labels = None
depends_on = None


def upgrade():
    columns = [c["name"] for c in sa.inspect(op.get_bind()).get_columns("comment")]
    if "parent_id" not in columns:
        op.add_column("comment", sa.Column("parent_id", sa.Integer))


def downgrade():
    op.drop_column("comment", "parent_id")
