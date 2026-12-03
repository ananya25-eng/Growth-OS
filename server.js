
const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

// DATA FOLDER
const DATA_DIR = path.join(__dirname, "data");

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// JSON FILES
const files = {
    users: path.join(DATA_DIR, "users.json"),
    goals: path.join(DATA_DIR, "goals.json"),
    habits: path.join(DATA_DIR, "habits.json")
};

// CREATE JSON FILES IF NOT EXIST
for (const file of Object.values(files)) {
    if (!fs.existsSync(file)) {
        fs.writeFileSync(file, "[]", "utf8");
    }
}

// READ JSON DATA
function readData(type) {
    try {
        return JSON.parse(
            fs.readFileSync(files[type], "utf8")
        );
    } catch (error) {
        return [];
    }
}

// SAVE JSON DATA
function writeData(type, data) {
    fs.writeFileSync(
        files[type],
        JSON.stringify(data, null, 2),
        "utf8"
    );
}

// PASSWORD HASHING
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}

// VERIFY PASSWORD
function verifyPassword(password, stored) {
    const [salt, originalHash] = (stored || "").split(":");

    if (!salt || !originalHash) return false;

    const hash = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHash, "hex");

    return original.length === hash.length &&
        crypto.timingSafeEqual(hash, original);
}

// MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || "growth-os-class-project-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// SERVE FRONTEND FILES
app.use(express.static(path.join(__dirname, "public")));

// HOMEPAGE ROUTE - FIX FOR CANNOT GET /
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

// AUTHENTICATION MIDDLEWARE
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    next();
}

// ===============================
// SIGNUP
// ===============================

app.post("/api/signup", (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "All fields are required."
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            message: "Enter a valid email address."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters."
        });
    }

    const users = readData("users");
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = users.find(
        user => user.email === normalizedEmail
    );

    if (existingUser) {
        return res.status(409).json({
            message: "Account already exists. Please login."
        });
    }

    const user = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString()
    };

    users.push(user);
    writeData("users", users);

    req.session.userId = user.id;

    res.status(201).json({
        message: "Account created successfully!",
        user: {
            name: user.name,
            email: user.email
        }
    });
});

// ===============================
// LOGIN
// ===============================

app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    const users = readData("users");

    const user = users.find(
        item => item.email === email.trim().toLowerCase()
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({
            message: "Incorrect email or password."
        });
    }

    req.session.userId = user.id;

    res.json({
        message: "Login successful!",
        user: {
            name: user.name,
            email: user.email
        }
    });
});

// ===============================
// LOGOUT
// ===============================

app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
        res.json({
            message: "Logged out successfully."
        });
    });
});

// ===============================
// CURRENT USER
// ===============================

app.get("/api/me", requireLogin, (req, res) => {
    const user = readData("users").find(
        item => item.id === req.session.userId
    );

    if (!user) {
        return res.status(401).json({
            message: "User not found."
        });
    }

    res.json({
        name: user.name,
        email: user.email
    });
});

// ===============================
// GET GOALS
// ===============================

app.get("/api/goals", requireLogin, (req, res) => {
    const goals = readData("goals").filter(
        item => item.userId === req.session.userId
    );

    res.json(goals);
});

// ADD GOAL
app.post("/api/goals", requireLogin, (req, res) => {
    const { title, description, targetDate } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Goal title is required."
        });
    }

    const goals = readData("goals");

    const goal = {
        id: crypto.randomUUID(),
        userId: req.session.userId,
        title: title.trim(),
        description: (description || "").trim(),
        targetDate: targetDate || "",
        completed: false,
        createdAt: new Date().toISOString()
    };

    goals.push(goal);
    writeData("goals", goals);

    res.status(201).json(goal);
});

// UPDATE GOAL
app.patch("/api/goals/:id", requireLogin, (req, res) => {
    const goals = readData("goals");

    const goal = goals.find(
        item =>
            item.id === req.params.id &&
            item.userId === req.session.userId
    );

    if (!goal) {
        return res.status(404).json({
            message: "Goal not found."
        });
    }

    goal.completed = Boolean(req.body.completed);

    writeData("goals", goals);

    res.json(goal);
});

// DELETE GOAL
app.delete("/api/goals/:id", requireLogin, (req, res) => {
    const goals = readData("goals");

    const updatedGoals = goals.filter(
        item =>
            !(item.id === req.params.id &&
            item.userId === req.session.userId)
    );

    writeData("goals", updatedGoals);

    res.json({
        message: "Goal deleted successfully."
    });
});

// ===============================
// GET HABITS
// ===============================

app.get("/api/habits", requireLogin, (req, res) => {
    const habits = readData("habits").filter(
        item => item.userId === req.session.userId
    );

    res.json(habits);
});

// ADD HABIT
app.post("/api/habits", requireLogin, (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Habit name is required."
        });
    }

    const habits = readData("habits");

    const habit = {
        id: crypto.randomUUID(),
        userId: req.session.userId,
        title: title.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };

    habits.push(habit);
    writeData("habits", habits);

    res.status(201).json(habit);
});

// UPDATE HABIT
app.patch("/api/habits/:id", requireLogin, (req, res) => {
    const habits = readData("habits");

    const habit = habits.find(
        item =>
            item.id === req.params.id &&
            item.userId === req.session.userId
    );

    if (!habit) {
        return res.status(404).json({
            message: "Habit not found."
        });
    }

    habit.completed = Boolean(req.body.completed);

    writeData("habits", habits);

    res.json(habit);
});

// DELETE HABIT
app.delete("/api/habits/:id", requireLogin, (req, res) => {
    const habits = readData("habits");

    const updatedHabits = habits.filter(
        item =>
            !(item.id === req.params.id &&
            item.userId === req.session.userId)
    );

    writeData("habits", updatedHabits);

    res.json({
        message: "Habit deleted successfully."
    });
});

// ===============================
// SERVER STATUS
// ===============================

app.get("/api/health", (req, res) => {
    res.json({
        status: "Growth OS server is running!"
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("Growth OS Server Started!");
    console.log(`Website: http://localhost:${PORT}`);
    console.log("--------------------------------");
});
