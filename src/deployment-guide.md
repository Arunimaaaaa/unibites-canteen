# UniBites Vercel Deployment Guide

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **Supabase Project**: Ensure your Supabase project is set up and running
3. **GitHub Repository**: Push your code to a GitHub repository
4. **PhonePe Merchant Account**: For payment processing

## Step 1: Prepare Your Repository

1. **Initialize Git** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: UniBites canteen management system"
   ```

2. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/yourusername/unibites-canteen.git
   git branch -M main
   git push -u origin main
   ```

## Step 2: Deploy Supabase Edge Functions

Before deploying the frontend, deploy your Supabase Edge Functions:

1. **Install Supabase CLI**:
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase**:
   ```bash
   supabase login
   ```

3. **Link your project**:
   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   ```

4. **Deploy Edge Functions**:
   ```bash
   supabase functions deploy server
   ```

5. **Set Environment Variables in Supabase**:
   Go to your Supabase Dashboard → Settings → Edge Functions → Environment Variables:
   - `PHONEPE_MERCHANT_ID`: Your PhonePe merchant ID
   - `PHONEPE_SALT_KEY`: Your PhonePe salt key
   - `PHONEPE_SALT_INDEX`: Your PhonePe salt index (usually "1")

## Step 3: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard

1. **Connect Repository**:
   - Go to [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Build Settings**:
   - Framework Preset: Vite
   - Root Directory: `./` (leave as default)
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Add Environment Variables**:
   In the deployment settings, add these environment variables:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_PHONEPE_MERCHANT_ID=your-merchant-id
   NODE_ENV=production
   ```

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Add Environment Variables**:
   ```bash
   vercel env add VITE_SUPABASE_URL
   vercel env add VITE_SUPABASE_ANON_KEY
   vercel env add VITE_PHONEPE_MERCHANT_ID
   ```

## Step 4: Configure Environment Variables

### Required Environment Variables

Create these in your Vercel project settings:

**Frontend (Vercel)**:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_PHONEPE_MERCHANT_ID=your-merchant-id
NODE_ENV=production
```

**Backend (Supabase Edge Functions)**:
```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PHONEPE_MERCHANT_ID=your-merchant-id
PHONEPE_SALT_KEY=your-salt-key
PHONEPE_SALT_INDEX=1
```

## Step 5: Domain Configuration

1. **Custom Domain** (Optional):
   - Go to your Vercel project settings
   - Navigate to "Domains"
   - Add your custom domain (e.g., `unibites.yourdomain.com`)

2. **SSL Certificate**:
   - Vercel automatically provides SSL certificates
   - Your site will be available at `https://your-app.vercel.app`

## Step 6: Post-Deployment Setup

### 1. Update CORS Settings in Supabase

In your Supabase Dashboard → Settings → API → CORS Configuration:
```
https://your-app.vercel.app
https://your-custom-domain.com (if using custom domain)
```

### 2. Update Authentication URLs

In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: Add your Vercel domain

### 3. Test Payment Integration

1. **PhonePe Sandbox**: Test with sandbox credentials first
2. **Production**: Switch to production credentials after testing

## Step 7: Monitoring and Analytics

### Enable Vercel Analytics

1. Go to your Vercel project dashboard
2. Navigate to "Analytics" tab
3. Enable analytics for performance monitoring

### Supabase Monitoring

1. Monitor database performance in Supabase Dashboard
2. Check Edge Function logs for any errors
3. Set up alerts for critical issues

## Troubleshooting Common Issues

### Build Errors

1. **Module Resolution Issues**:
   ```bash
   npm install --legacy-peer-deps
   ```

2. **TypeScript Errors**:
   - Check `tsconfig.json` configuration
   - Ensure all types are properly imported

### Runtime Errors

1. **CORS Issues**:
   - Verify CORS settings in Supabase
   - Check that all domains are whitelisted

2. **Environment Variable Issues**:
   - Ensure all required variables are set
   - Check variable names match exactly (case-sensitive)

3. **Payment Issues**:
   - Verify PhonePe credentials
   - Check network connectivity to PhonePe APIs
   - Monitor Edge Function logs

### Performance Optimization

1. **Enable Vercel Speed Insights**:
   ```bash
   npm install @vercel/speed-insights
   ```

2. **Optimize Images**:
   - Use Vercel's automatic image optimization
   - Consider using WebP format

3. **Code Splitting**:
   - Already configured in `vite.config.ts`
   - Monitor bundle sizes in Vercel dashboard

## Security Considerations

1. **Environment Variables**:
   - Never expose service role keys to frontend
   - Use `VITE_` prefix only for public variables

2. **API Security**:
   - Implement rate limiting in Edge Functions
   - Use Row Level Security (RLS) in Supabase

3. **Content Security Policy**:
   - Configure CSP headers in `vercel.json`
   - Whitelist only necessary domains

## Continuous Deployment

Vercel automatically deploys:
- **Production**: When you push to `main` branch
- **Preview**: When you create pull requests

### Branch Deployments

1. **Staging Environment**:
   ```bash
   git checkout -b staging
   git push origin staging
   ```

2. **Configure Branch-specific Environment Variables**:
   - Use different Supabase projects for staging/production
   - Set up separate PhonePe merchant accounts if needed

## Support and Resources

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **Supabase Documentation**: [supabase.com/docs](https://supabase.com/docs)
- **PhonePe Integration**: [developer.phonepe.com](https://developer.phonepe.com)

## Final Checklist

- [ ] Repository pushed to GitHub
- [ ] Supabase Edge Functions deployed
- [ ] Environment variables configured
- [ ] Vercel project deployed
- [ ] Custom domain configured (if applicable)
- [ ] CORS settings updated
- [ ] Authentication URLs configured
- [ ] Payment integration tested
- [ ] Analytics enabled
- [ ] Security measures implemented

Your UniBites application should now be live and accessible at your Vercel URL!