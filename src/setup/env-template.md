# UniBites Environment Variables Template

## 🔧 Required Environment Variables

Your UniBites system needs these environment variables to be configured in your Supabase Edge Functions:

### ✅ Supabase Configuration
These are automatically provided by Supabase:

```env
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
SUPABASE_DB_URL=postgresql://postgres:[PASSWORD]@db.YOUR_PROJECT_ID.supabase.co:5432/postgres
```

### 💳 Payment Configuration (PhonePe)
You need to add these manually:

```env
PHONEPE_MERCHANT_ID=your_phonepe_merchant_id
PHONEPE_SALT_KEY=your_phonepe_salt_key
PHONEPE_SALT_INDEX=your_phonepe_salt_index
```

## 📋 How to Get These Values

### Supabase Values (Auto-configured)
1. Go to your Supabase project dashboard
2. Navigate to **Settings → API**
3. Copy the following:
   - **URL**: Project URL
   - **anon public**: Public API key  
   - **service_role**: Service role key (keep secret!)

### PhonePe Values (Manual setup required)
1. Sign up at [PhonePe Business](https://business.phonepe.com/)
2. Complete merchant onboarding process
3. Get your credentials from PhonePe team:
   - **Merchant ID**: Your unique merchant identifier
   - **Salt Key**: Used for checksum generation (keep secret!)
   - **Salt Index**: Index number for salt key

## 🚀 Setting Up Environment Variables

### In Supabase Edge Functions
The environment variables are managed through the Supabase CLI or dashboard:

1. **Via Supabase Dashboard:**
   - Go to **Edge Functions** in your project
   - Click on **Settings**
   - Add your PhonePe credentials

2. **Via Supabase CLI:**
   ```bash
   supabase secrets set PHONEPE_MERCHANT_ID=your_merchant_id_here
   supabase secrets set PHONEPE_SALT_KEY=your_salt_key_here
   supabase secrets set PHONEPE_SALT_INDEX=your_salt_index_here
   ```

## 🔒 Security Notes

### ⚠️ NEVER expose these in frontend code:
- `SUPABASE_SERVICE_ROLE_KEY`
- `PHONEPE_SALT_KEY`
- `PHONEPE_SALT_INDEX`
- Any `_SECRET` or `_PRIVATE` keys

### ✅ Safe for frontend:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` 
- `PHONEPE_MERCHANT_ID` (in some cases)

## 🧪 Testing Configuration

### Sandbox Mode (Recommended for development)
```env
PHONEPE_MERCHANT_ID=PGTESTPAYUAT
PHONEPE_SALT_KEY=099eb0cd-02cf-4e2a-8aca-3e6c6aff0399
PHONEPE_SALT_INDEX=1
```

### Production Mode (Only for live deployment)
```env
PHONEPE_MERCHANT_ID=your_production_merchant_id
PHONEPE_SALT_KEY=your_production_salt_key
PHONEPE_SALT_INDEX=your_production_salt_index
```

## 🔍 Verification

After setting up, verify your configuration:

1. **Check Supabase Connection**: The app should load without errors
2. **Test Authentication**: Try signing up a new user
3. **Test Menu Loading**: Menu items should appear
4. **Test Payment**: Use the payment demo component

## 📞 Troubleshooting

### Common Issues:

1. **"Failed to fetch" errors**: 
   - Check SUPABASE_URL is correct
   - Verify project is not paused

2. **Authentication failures**:
   - Verify SUPABASE_ANON_KEY is correct
   - Check if email confirmation is required

3. **Payment initialization errors**:
   - Verify PHONEPE_MERCHANT_ID is set
   - Ensure you're using sandbox credentials for development
   - Check that PHONEPE_SALT_KEY and PHONEPE_SALT_INDEX are correct

4. **Server errors**:
   - Check SUPABASE_SERVICE_ROLE_KEY is correct
   - Verify Edge Function is deployed

---

**🎯 Once all variables are set, your UniBites system will be fully operational!**