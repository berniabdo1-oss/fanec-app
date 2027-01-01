"""baseline

Revision ID: 037e482567d7
Revises: 
Create Date: 2026-12-31 23:52:00.590110

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '037e482567d7'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    # ينشئ الجداول الناقصة فقط، فيعمل مع قاعدة بيانات جديدة أو قديمة
    from flask import current_app
    current_app.extensions["migrate"].db.metadata.create_all(bind=op.get_bind())


def downgrade():
    pass
