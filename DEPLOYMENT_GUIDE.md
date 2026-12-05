# 🚀 ATS Application Deployment Guide
## Complete Step-by-Step for Zero-Cost Deployment on Render.com

---

## 📋 **PHASE 1: PRE-DEPLOYMENT PREPARATION**

### **1.1 Account Setup (All Free)**
1. **GitHub Account** - Push code to repository
2. **Render.com Account** - Deploy services
3. **Cloudinary Account** - File storage (resume uploads)
4. **Resend Account** - Email service (optional)

### **1.2 Code Preparation Checklist**
- [ ] Push latest code to GitHub
- [ ] Remove hardcoded `localhost` URLs
- [ ] Configure environment variables
- [ ] Test build locally

---

## 🔧 **PHASE 2: BACKEND DEPLOYMENT (Render.com)**

### **2.1 Create PostgreSQL Database**
1. Go to Render.com → New → PostgreSQL
2. **Name**: `ats-database-prod`
3. **Database**: `ats_production`
4. **Region**: Choose closest to you
5. **Save the connection URL** (will look like: `postgresql://user:pass@host:5432/db`)

### **2.2 Deploy Backend Service**
1. **New → Web Service**
2. **Connect GitHub Repository**
3. **Configure:**
   ```
   Name: ats-backend
   Environment: Node
   Build Command: npm install && npm run build
   Start Command: npm run start:prod
   ```

4. **Environment Variables:**
   ```
   DATABASE_URL=your_postgres_connection_url
   NODE_ENV=production
   PORT=10000
   CORS_ORIGINS=https://your-frontend-url.onrender.com
   
   # Cloudinary (for resume uploads)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   
   # JWT Secrets
   JWT_SECRET=generate_strong_secret_here
   JWT_REFRESH_SECRET=generate_strong_secret_here
   ```

5. **Instance Type**: Starter (Free tier)
6. Click **Create Web Service**

---

## 🌐 **PHASE 3: FRONTEND DEPLOYMENT (Render.com)**

### **3.1 Deploy as Static Site**
1. **New → Static Site**
2. **Connect GitHub Repository**
3. **Configure:**
   ```
   Name: ats-frontend
   Build Command: npm install && npm run build
   Publish Directory: dist
   ```

4. **Environment Variables:**
   ```
   VITE_API_URL=https://your-backend-url.onrender.com/api
   VITE_NODE_ENV=production
   ```

5. Click **Create Static Site**

---

## 🗄️ **PHASE 4: DATABASE MIGRATION**

### **4.1 Run Migrations**
Once backend is deployed:
1. **Open Render Dashboard** → Backend Service → Shell
2. **Run commands:**
   ```bash
   # Navigate to backend directory
   cd backend
   
   # Generate Prisma client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate deploy
   
   # Optional: Seed database
   npx prisma db seed
   ```

### **4.2 Verify Database**
```sql
-- Check tables
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Check applications table constraints
SELECT conname, contype, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'applications'::regclass;
```

---

## 📁 **PHASE 5: FILE UPLOAD SETUP (Cloudinary)**

### **5.1 Create Cloudinary Account**
1. **Sign up at** [cloudinary.com](https://cloudinary.com)
2. **Free tier includes**: 25GB storage, 25GB bandwidth/month

### **5.2 Get Credentials**
1. **Dashboard → Account Details**
2. **Copy:**
   - Cloud Name
   - API Key
   - API Secret

### **5.3 Update Backend Environment**
1. **Render Dashboard** → Backend Service → Environment
2. **Add variables:**
   ```
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
3. **Redeploy** backend

---

## ✉️ **PHASE 6: EMAIL SERVICE SETUP (Optional)**

### **6.1 Create Resend Account**
1. **Sign up at** [resend.com](https://resend.com)
2. **Free tier**: 3,000 emails/month

### **6.2 Configure**
1. **Verify domain** or use Resend test domain
2. **Get API Key**
3. **Add to backend:**
   ```
   RESEND_API_KEY=your_api_key
   EMAIL_FROM=noreply@yourdomain.com
   ```

---

## 🧪 **PHASE 7: TESTING DEPLOYMENT**

### **7.1 Test Endpoints**
```
GET    https://backend-url.onrender.com/api/health
GET    https://backend-url.onrender.com/api/job-positions
POST   https://backend-url.onrender.com/api/applications
```

### **7.2 Test File Upload**
1. **Go to frontend**: `https://frontend-url.onrender.com`
2. **Apply for a job** with resume upload
3. **Verify** resume is stored in Cloudinary

### **7.3 Test Authentication**
1. **Login** with test credentials
2. **Verify** JWT tokens work
3. **Test** protected endpoints

---

## ⚠️ **PHASE 8: COMMON ISSUES & SOLUTIONS**

### **Issue 1: CORS Errors**
**Solution**: Update backend CORS configuration:
```typescript
// main.ts
app.enableCors({
  origin: ['https://your-frontend-url.onrender.com'],
  credentials: true,
});
```

### **Issue 2: Database Connection**
**Solution**: Verify DATABASE_URL format:
```
postgresql://user:password@host:5432/dbname?schema=public
```

### **Issue 3: File Upload Fails**
**Solution**: Check Cloudinary credentials and file size limits (5MB)

### **Issue 4: Build Failures**
**Solution**: Check Render logs and verify package.json scripts

---

## 📊 **PHASE 9: MONITORING & MAINTENANCE**

### **9.1 Free Monitoring Tools**
1. **Render Logs** - Built-in logging
2. **Cloudinary Dashboard** - File upload stats
3. **Resend Dashboard** - Email delivery stats

### **9.2 Free Tier Limits**
| Service | Free Limit | What Happens |
|---------|-----------|--------------|
| **Render Backend** | 750 hrs/month | Sleeps after inactivity |
| **Render PostgreSQL** | 1GB storage | Read-only when full |
| **Cloudinary** | 25GB storage/bandwidth | Uploads blocked |
| **Resend** | 3,000 emails/month | Emails blocked |

### **9.3 Cost Management**
- **Monitor usage** monthly
- **Set up alerts** for limits
- **Backup database** regularly

---

## 🔄 **PHASE 10: UPDATING DEPLOYMENT**

### **10.1 Code Updates**
1. **Push changes** to GitHub
2. **Render auto-deploys** from main branch
3. **Verify** deployment succeeded

### **10.2 Database Updates**
```bash
# Create new migration
npx prisma migrate dev --name add-feature

# Deploy migration
npx prisma migrate deploy
```

### **10.3 Environment Changes**
1. **Render Dashboard** → Environment
2. **Add/update variables**
3. **Manual redeploy**

---

## ✅ **DEPLOYMENT CHECKLIST**

### **Before Deployment:**
- [ ] Code pushed to GitHub
- [ ] Local build succeeds
- [ ] Environment variables documented
- [ ] Database backup taken

### **During Deployment:**
- [ ] Database deployed
- [ ] Backend deployed
- [ ] Frontend deployed
- [ ] Migrations run
- [ ] File upload configured

### **After Deployment:**
- [ ] All endpoints tested
- [ ] File upload tested
- [ ] Authentication tested
- [ ] Mobile responsive tested
- [ ] Performance tested

---

## 📞 **SUPPORT & TROUBLESHOOTING**

### **Render Support**
- **Documentation**: [render.com/docs](https://render.com/docs)
- **Community**: [render.com/community](https://render.com/community)

### **Prisma Support**
- **Documentation**: [prisma.io/docs](https://prisma.io/docs)
- **GitHub Issues**: [github.com/prisma/prisma](https://github.com/prisma/prisma)

### **Cloudinary Support**
- **Documentation**: [cloudinary.com/documentation](https://cloudinary.com/documentation)
- **Free Tier FAQ**: Check Cloudinary dashboard

---

## 🎯 **QUICK START COMMANDS**

```bash
# 1. Clone and setup
git clone your-repo-url
cd ats

# 2. Local testing
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev

# 3. Production build test
cd backend && npm run build
cd frontend && npm run build

# 4. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main
```

---

## ⏱️ **ESTIMATED TIME: 30-60 MINUTES**

### **Quick Path (30 mins):**
1. Push to GitHub (5 mins)
2. Deploy on Render (15 mins)
3. Configure Cloudinary (5 mins)
4. Test (5 mins)

### **Detailed Path (60 mins):**
1. Code preparation (10 mins)
2. Account setup (10 mins)
3. Deployment (20 mins)
4. Testing & verification (20 mins)

---

**✅ Your ATS application is now ready for zero-cost deployment!**