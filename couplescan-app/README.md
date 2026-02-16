# 💑 CoupleScan

Discover your vibe together ✨

## 🚀 Quick Deploy to Vercel

### Option 1: Deploy via GitHub (Recommended)

1. **Create a GitHub repository**
   - Go to https://github.com/new
   - Name it `couplescan`
   - Don't initialize with README (we have one)

2. **Push this code to GitHub**
   ```bash
   cd couplescan-app
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/couplescan.git
   git push -u origin main
   ```

3. **Deploy on Vercel**
   - Go to https://vercel.com/new
   - Import your `couplescan` repository
   - Add environment variables:
     - `NEXT_PUBLIC_SUPABASE_URL` = `https://yhsumaqlbtqlehfandty.supabase.co`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inloc3VtYXFsYnRxbGVoZmFuZHR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyMjg0NTMsImV4cCI6MjA4NjgwNDQ1M30.3YQCYD5YjO49czCjt4TJKLzuTVwePdFnt17azRCygJ4`
   - Click **Deploy**
   - Done! 🎉

### Option 2: Deploy without GitHub

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   cd couplescan-app
   vercel
   ```

3. **Add environment variables in Vercel dashboard**
   - Go to your project settings
   - Environment Variables section
   - Add the two variables above

## 🏃 Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create .env.local**
   ```bash
   cp .env.local.example .env.local
   ```

3. **Run dev server**
   ```bash
   npm run dev
   ```

4. **Open** http://localhost:3000

## 📦 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Deployment**: Vercel

## 🎨 Features

- ✅ Photo upload
- ✅ Zodiac compatibility analysis
- ✅ Real-time ritual animation
- ✅ Freemium results
- ✅ Premium paywall
- 🔜 Stripe payment integration
- 🔜 PDF report generation
- 🔜 Email sending

## 📝 Environment Variables

Required for deployment:

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon/public key

## 🐛 Troubleshooting

**Build fails?**
- Make sure all dependencies are installed
- Check environment variables are set

**Images not uploading?**
- Verify Supabase storage bucket `couple-photos` exists
- Check bucket is public

**Database errors?**
- Confirm all tables are created (run schema.sql)
- Verify zodiac data is loaded (run zodiac_data.sql)

## 📧 Support

Questions? Issues? Let me know!
