GROWTH OS - SECOND EVALUATION PROJECT

REQUIREMENTS
- Windows 10/11 or macOS/Linux
- Node.js LTS (includes npm)
- Internet connection for the first dependency installation

RUN ON WINDOWS
1. Extract this ZIP completely.
2. Install Node.js LTS from https://nodejs.org/ if it is not installed.
3. Double-click start.bat.
4. Open http://localhost:3000 in your browser.
5. Keep the terminal window open while testing.

RUN ON MAC / LINUX
1. Open Terminal in this project folder.
2. Run: npm install
3. Run: npm start
4. Open http://localhost:3000

TEAM FILE OWNERSHIP (SUGGESTED)
Person 1: public/index.html, public/index.js, public/style.css
Person 2: public/login.html, public/signup.html, public/login.js, public/login.css
Person 3: public/dashboard.html, public/dashboard.js, public/dashboard.css
Shared backend: server.js, package.json, data/

IMPORTANT
- Signup is kept as an auxiliary page so account creation remains available. It shares login.js with login.html.
- The three main page owners have separate HTML and JavaScript files.
- data/*.json start empty to avoid sharing the original testers' personal data. The server creates missing data files automatically.
- Do not open HTML files by double-clicking them. Run the server and use localhost.
- This is a class demonstration project, not production-ready authentication.
