from database import Base, engine

# Import all models so SQLAlchemy registers their tables.
from models.db_models import (
    User,
    Scan,
    FindingRecord,
    ModuleResultRecord,
    ContactMessage,
)

def init_db():
    print("Creating AI-IWSAP database tables...")

    Base.metadata.create_all(bind=engine)

    print("Database tables created successfully!")


if __name__ == "__main__":
    init_db()