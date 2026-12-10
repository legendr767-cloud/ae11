# AE11: go live (no commands needed)
1. Put these files in a GitHub repository and import it into Vercel.
2. In Vercel, add these environment variables:
   - DATABASE_URL: PostgreSQL connection string (direct or session mode, not transaction pooling)
   - AUTH_SECRET: 32+ random characters
   - ADMIN_EMAIL, ADMIN_PASSWORD (12+ characters)
   - SUPABASE_URL, SUPABASE_SECRET_KEY (photos are stored in Supabase Storage, bucket listing-images)
   - SITE_URL: the site's address
3. Deploy. The build creates the tables, categories and admin account.
4. Sign in at /login, then add contact details at /admin/settings.

Use an empty database. For local work: npm install, copy .env.example to .env, npx prisma migrate deploy, npm run seed, npm run dev.

## Database: Supabase
Project "ae11" (eu-west-3) is created. In Supabase: Project Settings, Database, reset the database password, then copy the Session pooler connection string (port 5432) into DATABASE_URL in Vercel. Row-level security is switched on for every table by the second migration, so the public Supabase API cannot read the data. Only the site's server reaches it.
