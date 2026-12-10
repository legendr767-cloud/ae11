# AE11: go live (no commands needed)
1. Put these files in a GitHub repository and import it into Vercel.
2. In Vercel, add these environment variables:
   - DATABASE_URL: PostgreSQL connection string (direct or session mode, not transaction pooling)
   - AUTH_SECRET: 32+ random characters
   - ADMIN_EMAIL, ADMIN_PASSWORD (12+ characters)
   - CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
   - SITE_URL: the site's address
3. Deploy. The build creates the tables, categories and admin account.
4. Sign in at /login, then add contact details at /admin/settings.

Use an empty database. For local work: npm install, copy .env.example to .env, npx prisma migrate deploy, npm run seed, npm run dev.
