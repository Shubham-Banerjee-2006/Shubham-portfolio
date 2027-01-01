# Put the site online (backend: Render, frontend: Vercel)

1. Get two free keys:
   - AI: https://aistudio.google.com -> Get API key
   - Email: https://resend.com -> sign up with aec.cse.2024shubhambanerjee@gmail.com -> API Keys
2. GitHub: create a new repository and upload the unzipped project (no node_modules, no .env).
3. Render -> New -> Web Service -> pick the repository
   - Build command: npm install
   - Start command: node server.js
   - Instance type: Free
   - Environment variables: GEMINI_API_KEY, RESEND_API_KEY, CONTACT_TO=aec.cse.2024shubhambanerjee@gmail.com
4. Open https://<your-service>.onrender.com/api/health . It should show "ai":true and "email":true.
5. In vercel.json replace https://YOUR-BACKEND.onrender.com with your Render address. Commit.
6. Vercel -> Add New -> Project -> import the same repository -> Deploy. Framework: Vite. No environment variables.
7. Open the Vercel link. Test both AI tabs and send yourself a message from the contact form (check Spam too).

Never put a key in the code or on GitHub.
