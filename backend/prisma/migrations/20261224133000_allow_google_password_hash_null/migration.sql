-- Google Sign-In users do not have a password.
ALTER TABLE "users" ALTER COLUMN "passwordHash" DROP NOT NULL;
