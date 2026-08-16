-- ClickAPI Schema

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "fullName" VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  "passwordHash" VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  "subscriptionPlan" VARCHAR(50) NOT NULL DEFAULT 'free',
  "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  "verificationToken" VARCHAR(255),
  "resetToken" VARCHAR(255),
  "resetTokenExpiresAt" TIMESTAMP WITH TIME ZONE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- We could add indexes here if needed
-- CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
