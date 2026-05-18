"""add image description column

Revision ID: ea6ad0d44280
Revises: 
Create Date: 2026-05-18 10:30:51.922551

"""
from alembic import op
import sqlalchemy as sa

revision = "ea6ad0d44280"
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column(
        "images",
        sa.Column(
            "image_desc",
            sa.Text(),
            nullable=False,
            server_default="",
        ),
    )

def downgrade() -> None:
    op.drop_column("images", "image_desc")