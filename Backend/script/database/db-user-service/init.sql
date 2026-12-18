DO $$ BEGIN
    CREATE TYPE "EmailStatus" AS ENUM('un-verified', 'verified');
    EXCEPTION WHEN duplicate_object THEN NULL;  -- ignore the error
    END $$;

DO $$ BEGIN
    CREATE TYPE "AccountStatus" AS ENUM('on-verifying', 'working', 'banned', 'deleted');
    EXCEPTION WHEN duplicate_object THEN NULL;  -- ignore the error
    END $$;

DO $$ BEGIN
    CREATE TYPE "RoleType" AS ENUM('admin', 'user');
    EXCEPTION WHEN duplicate_object THEN NULL;  -- ignore the error
    END $$;

CREATE TABLE IF NOT EXISTS "user" (
    "ID" bigint PRIMARY KEY,
    "privateName" varchar(30),
    "email" varchar(50),
    "emailStatus" "EmailStatus",
    "accountStatus" "AccountStatus",
    "password" varchar(200)
);

CREATE TABLE IF NOT EXISTS "role" (
    "ID" bigint PRIMARY KEY,
    "role" "RoleType"
);

CREATE TABLE IF NOT EXISTS "user_role" (
    "userID" bigint REFERENCES "user" ("ID"),
    "roleID" bigint REFERENCES "role" ("ID")
);

-- Insert into Role table
INSERT INTO public.role ("ID", "role") VALUES (1, 'admin') ON CONFLICT DO NOTHING;

INSERT INTO public.role ("ID", "role") VALUES (2, 'user') ON CONFLICT DO NOTHING;
    
-- Insert into User table
INSERT INTO public."user"
    ("ID", "privateName", email, "emailStatus", "accountStatus", password)
    OVERRIDING SYSTEM VALUE
	VALUES (1, 'admin', 'hoanghaidinh.dev@gmail.com', 'verified', 'working', '$scrypt$ln=17,r=8,p=1$po0hGQrj4x9FNUYZtmktkA$ZtoNjcMvE8SUAp/EDxA/Edj0qn/DYHdwUZ+N4x2FjvA')
    ON CONFLICT DO NOTHING;

-- Insert into UserRole table
INSERT INTO public.user_role ("userID", "roleID") VALUES (1, 1) ON CONFLICT DO NOTHING;