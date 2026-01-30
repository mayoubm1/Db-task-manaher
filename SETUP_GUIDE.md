# 🚀 Quick Setup Guide

## Prerequisites Checklist
- ✅ Supabase account created
- ✅ Project URL: `https://vrfyjirddfdnwuffzqhb.supabase.co`
- ✅ API keys configured in the application

## Step-by-Step Setup (5 minutes)

### 1️⃣ Create Database Table

Open your [Supabase Dashboard](https://app.supabase.com/project/vrfyjirddfdnwuffzqhb) and go to **SQL Editor**.

Copy and paste this SQL command:

```sql
CREATE TABLE tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for testing)
CREATE POLICY "Allow all operations" ON tasks
    FOR ALL USING (true) WITH CHECK (true);
```

Click **RUN** and verify the table appears in the Table Editor.

### 2️⃣ Launch the Application

Simply open `index.html` in your web browser, or deploy the files to any web hosting service:

- **Local Testing**: Double-click `index.html`
- **Web Server**: Upload all files and access via URL
- **GitHub Pages**: Push to repository and enable Pages
- **Netlify/Vercel**: Drag and drop the project folder

### 3️⃣ Verify Connection

1. Open the application in your browser
2. Check the header for **"Connected"** status (green indicator)
3. Try adding a test task
4. Verify it appears in the list

### 4️⃣ Test All Features

- ✅ Add a new task
- ✅ Edit an existing task
- ✅ Mark task as completed (checkbox)
- ✅ Filter tasks by status
- ✅ Search for tasks
- ✅ Delete a task
- ✅ Refresh to see updates

## 🎉 You're Done!

Your Supabase Task Manager is now fully functional!

## 🔧 Troubleshooting

### "Table not found" Error
- **Cause**: Database table hasn't been created
- **Fix**: Run the SQL command from Step 1

### "Connection failed" Error
- **Cause**: Network issue or incorrect API credentials
- **Fix**: 
  - Check your internet connection
  - Verify Supabase project is active
  - Check `js/app.js` has correct URL and API key

### Tasks Not Showing
- **Cause**: RLS (Row Level Security) blocking access
- **Fix**: Ensure the policy from Step 1 was created
- **Check**: Open browser console (F12) for error messages

### Real-time Updates Not Working
- **Cause**: Real-time feature not enabled in Supabase
- **Fix**: 
  - Go to Supabase Dashboard → Database → Replication
  - Enable replication for the `tasks` table

## 📚 Next Steps

After successful setup:

1. **Customize the UI**: Edit `css/style.css` to match your brand
2. **Add Authentication**: Implement user login (see README.md)
3. **Deploy to Production**: Upload to your hosting service
4. **Share with Team**: Send them the live URL

## 🔗 Useful Links

- **Application**: `index.html` (your main file)
- **Supabase Dashboard**: https://app.supabase.com
- **Documentation**: See `README.md` for full details
- **Supabase Docs**: https://supabase.com/docs

## 💡 Tips

- **Test First**: Always test locally before deploying
- **Monitor Database**: Use Supabase dashboard to monitor usage
- **Backup Data**: Export tasks regularly during testing
- **Browser Console**: Keep F12 developer tools open for debugging

---

Need help? Check `README.md` for comprehensive documentation!
