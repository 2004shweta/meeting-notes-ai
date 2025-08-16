# 🚀 Quick Setup Guide

## **Option 1: Test with Demo Mode (No API Key Required)**

1. **Start the application**:
   ```bash
   npm run dev
   ```

2. **Open your browser** to `http://localhost:3000`

3. **Test immediately**:
   - Upload the `sample-transcript.txt` file
   - Use any custom prompt
   - Click "Generate Summary"
   - The app will work in demo mode!

## **Option 2: Full AI Features (Requires API Keys)**

1. **Create `.env.local` file** in the root directory:
   ```env
   # OpenAI API Key (Required for AI summaries)
   OPENAI_API_KEY=your_openai_api_key_here
   
   # SMTP Settings (Required for email sharing)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password_here
   ```

2. **Get OpenAI API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/api-keys)
   - Create account and get API key
   - Add $5-10 credits to your account

3. **Configure Gmail for Email**:
   - Enable 2-Step Verification
   - Generate App Password for "Mail"
   - Use app password in `.env.local`

## **Demo Mode Features**

- ✅ File upload and processing
- ✅ Custom prompt input
- ✅ Summary generation (mock data)
- ✅ Summary editing
- ✅ Download functionality
- ❌ AI-powered summaries
- ❌ Email sharing

## **Full Mode Features**

- ✅ Everything from demo mode
- ✅ AI-powered summaries using GPT-3.5-turbo
- ✅ Email sharing via SMTP
- ✅ Intelligent prompt processing

## **Troubleshooting**

- **"OpenAI API key not configured"**: App will automatically use demo mode
- **"insufficient_quota"**: Add credits to your OpenAI account
- **Email not working**: Check SMTP settings and app passwords
- **Build errors**: Run `npm install` and check for missing dependencies

## **Next Steps**

1. Test the app in demo mode first
2. Get OpenAI API key when ready for AI features
3. Configure email settings for sharing functionality
4. Enjoy your AI-powered meeting notes summarizer!

