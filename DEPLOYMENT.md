# DEPLOYMENT GUIDE - TaskFlow Pro on Vercel

This guide will help you deploy TaskFlow Pro to Vercel with a MongoDB database.

## 📋 Prerequisites

Before starting, you need:
- A GitHub account (to push your code)
- A Vercel account (free at vercel.com)
- A MongoDB Atlas account (free tier available at mongodb.com/atlas)
- Git installed on your computer

## 🚀 Step-by-Step Deployment

### Step 1: Prepare MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Set up IP Whitelist:
   - Go to Network Access
   - Click "Add IP Address"
   - Select "Allow access from anywhere" (0.0.0.0/0)
4. Create a database user:
   - Go to Database Access
   - Create a new user with username and password
   - Give it "Read and write to any database" permissions
5. Get your connection string:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`)

### Step 2: Push Code to GitHub

1. Initialize Git in your project:
   ```bash
   cd task-tracker
   git init
   git add .
   git commit -m "Initial commit: TaskFlow Pro"
   ```

2. Create a new repository on GitHub (don't add README, .gitignore, license)

3. Push to GitHub:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/task-tracker.git
   git branch -M main
   git push -u origin main
   ```

### Step 3: Deploy to Vercel

1. Go to [Vercel](https://vercel.com) and sign in with GitHub
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Other
   - **Root Directory**: ./ (leave default)
5. Add Environment Variables:
   - Click "Environment Variables"
   - Add these variables:
     - **MONGODB_URI**: Paste your MongoDB connection string from Step 1
   - Click "Deploy"

5. Wait for deployment to complete (usually 2-3 minutes)

6. Your app will be live at: `https://your-project.vercel.app`

## ✅ Testing Your Deployment

1. Open your Vercel deployment URL
2. Test creating a task
3. Test all features:
   - ✓ Add task
   - ✓ Edit task
   - ✓ Complete task
   - ✓ Delete task
   - ✓ Search/Filter
   - ✓ Kanban Board
   - ✓ Analytics
   - ✓ Focus Timer
   - ✓ Dark/Light mode

## 🔧 Troubleshooting

### "API Not Working"
- Check MongoDB connection string in Vercel environment variables
- Verify IP whitelist in MongoDB Atlas includes 0.0.0.0/0

### "Frontend Not Loading"
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

### "Tasks Not Saving"
- Check browser console for errors (F12)
- Verify MongoDB connection string is correct
- Ensure MongoDB cluster is running (check MongoDB Atlas dashboard)

### "CORS Errors"
- This is handled in backend/server.js with CORS enabled
- If still having issues, check network tab in browser DevTools

## 🆙 Updating Your Deployment

After making changes:

1. Commit your changes:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push
   ```

2. Vercel automatically redeploys on push to main branch

3. Wait for deployment to complete

## 📦 Project Structure After Deployment

```
task-tracker/
├── backend/
│   ├── models/Task.js
│   ├── routes/tasks.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── css/styles.css
│   ├── js/app.js
│   └── index.html
├── vercel.json
├── .gitignore
└── .env (not committed, created locally)
```

## 🔐 Security Notes

- Never commit `.env` file (it's in .gitignore)
- Use Vercel's environment variables for sensitive data
- Keep your MongoDB password secure
- Only allow access from your application

## 🎯 Custom Domain (Optional)

To use a custom domain:
1. Go to your Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

## 📞 Support

If you encounter issues:
1. Check Vercel deployment logs (in Vercel dashboard)
2. Check browser console (F12)
3. Verify all environment variables are set correctly
4. Ensure MongoDB is accessible from Vercel

## 🎉 Success!

Your TaskFlow Pro is now live! Share the URL with others and start collaborating on tasks!

---

**Deployment URL**: `https://yourproject.vercel.app`

Happy tasking! 🚀⭐
