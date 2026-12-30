import getpass
import psycopg

password = getpass.getpass("PostgreSQL postgres password: ")

try:
    with psycopg.connect(
        host="localhost",
        port=5432,
        dbname="ai_iwsap",
        user="postgres",
        password=password,
        connect_timeout=5,
    ) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT current_database(), version()")
            database, version = cur.fetchone()
            print("Connection successful!")
            print("Database:", database)
            print("Server:", version.split(",")[0])
except Exception as exc:
    print("Connection failed:", exc)
    raise SystemExit(1)
