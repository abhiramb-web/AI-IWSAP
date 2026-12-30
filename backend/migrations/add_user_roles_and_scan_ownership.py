from sqlalchemy import text

from database import engine


def migrate():
    print("Starting user roles and scan ownership migration...")

    with engine.begin() as connection:

        # Add role to existing users.
        connection.execute(text("""
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS role VARCHAR(20)
            NOT NULL DEFAULT 'user';
        """))

        # Add nullable owner to existing scans.
        connection.execute(text("""
            ALTER TABLE scans
            ADD COLUMN IF NOT EXISTS user_id INTEGER;
        """))

        # Add foreign key if it does not already exist.
        connection.execute(text("""
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'fk_scans_user_id'
                ) THEN
                    ALTER TABLE scans
                    ADD CONSTRAINT fk_scans_user_id
                    FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE SET NULL;
                END IF;
            END
            $$;
        """))

        # Add index for efficient ownership filtering.
        connection.execute(text("""
            CREATE INDEX IF NOT EXISTS ix_scans_user_id
            ON scans(user_id);
        """))

        # Promote only the account explicitly selected as admin.
        result = connection.execute(text("""
            UPDATE users
            SET role = 'admin'
            WHERE id = 3
              AND email = 'abhiabhiramb6@gmail.com';
        """))

        if result.rowcount != 1:
            raise RuntimeError(
                "Expected admin account ID 3 was not found. "
                "Migration cancelled."
            )

        print("Database migration completed successfully.")


if __name__ == "__main__":
    migrate()