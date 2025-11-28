# Deployment Guide

## Production Checklist

- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] SSL certificates installed
- [ ] CDN configured
- [ ] Monitoring setup
- [ ] Error tracking enabled
- [ ] Security headers configured

---

## Vercel Deployment (Frontend)

### 1. Connect Repository
\`\`\`bash
vercel login
vercel link
\`\`\`

### 2. Configure Environment
\`\`\`
Dashboard → Settings → Environment Variables
Add:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
\`\`\`

### 3. Deploy
\`\`\`bash
vercel deploy --prod
\`\`\`

---

## Render Deployment (Backend)

### 1. Connect Repository
1. Push code to GitHub
2. Connect via Render dashboard

### 2. Create Web Service
- Environment: Node
- Build: `npm install && npm run build`
- Start: `npm start`

### 3. Set Environment Variables
\`\`\`
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
PORT=3000
\`\`\`

### 4. Deploy
Auto-deploys on git push to main

---

## Database Backups

### Supabase Automatic Backups
- Daily backups included
- 7-day retention (free tier)
- 30-day retention (paid tier)

### Manual Backup
\`\`\`bash
# Export database
pg_dump [connection_string] > backup.sql
\`\`\`

---

## Monitoring

### Error Tracking
Integrate Sentry:
\`\`\`bash
npm install @sentry/nextjs
\`\`\`

### Analytics
Use Vercel Analytics or Google Analytics

### Logging
Use Supabase real-time logs

---

## Security Hardening

### CORS Configuration
\`\`\`typescript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}))
\`\`\`

### Rate Limiting
\`\`\`bash
npm install express-rate-limit
\`\`\`

### Input Validation
\`\`\`bash
npm install joi
\`\`\`

---

## Scaling Tips

1. **Database**: Enable connection pooling
2. **Storage**: Use CDN for large files
3. **Caching**: Implement Redis caching
4. **API**: Use API Gateway for load balancing

---
