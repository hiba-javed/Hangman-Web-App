const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const http = require("http");
const { Server } = require("socket.io");

const Level = require("./models/Level");
const User = require("./models/User");
const addTestData = require("./TestData");
const socket = require("./socket")

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

const PORT = 8080;
const MONGO_URI = "mongodb://localhost:27017/hangman"
const JWT_SECRET = "this_should_be_in_env_but_its_ok";
const USERNAME_REGEX = /^[A-Za-z0-9 ]{3,20}$/;
const PASSWORD_REGEX = /^[A-Za-z0-9!@#$%^&*()_\-+=\[\]{};:'",.<>/?\\|`~]{8,32}$/;

// middleware for json and cors for frontend
app.use(express.json());
app.use(cors());

// database connection
const db = mongoose.connection;
db.on("error", (e) => {
    console.error(`error connecting: ${e}`);
});
db.on("open", () => {
    console.log("database connected");

    // load test data on start up if the database is empty
    addTestData();
});
mongoose.connect(MONGO_URI);

// connect socket
socket(io);


function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: "Access denied" });
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        req.user = decoded; // { id, role }
        next();
    } catch {
        res.status(401).json({ error: "Invalid token" });
    }
}

function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
    }
    next();
}


// POST route for user registration
app.post("/api/auth/register", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
    }

    if (!USERNAME_REGEX.test(username)) {
        return res.status(400).json({
            error: "Username must be 3-20 characters and contain only letters, numbers, and spaces."
        });
    }

    if (!PASSWORD_REGEX.test(password)) {
        return res.status(400).json({
            error: "Password must be 8-32 characters and contain letters, numbers, and special characters (no spaces)."
        });
    }

    try {
        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(400).json({ error: "User already exists" });
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = new User({
            username,
            password: hashed
        });

        await user.save();

        res.status(201).json({ message: "User registered" });
    } catch {
        res.status(500).json({ error: "Registration failed" });
    }
});

// POST route for user login
app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                role: user.role,
                score: user.score,
                gamesPlayed: user.gamesPlayed
            },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({ token });
    } catch {
        res.status(500).json({ error: "Login failed" });
    }
});

// GET route for user data
app.get("/api/users", authMiddleware, adminOnly, async (req, res) => {
    try {
        // fetch all users from MongoDB
        const users = await User.find().select("username role score gamesPlayed");

        res.status(200).json(users);
    } catch {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// DELETE route for removing requester account
app.delete("/api/users/delete", authMiddleware, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.user.id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json({ message: "Account deleted" });
    } catch {
        res.status(500).json({ error: "Failed to delete account" });
    }
});

// DELETE route to remove a user with the given username
app.delete("/api/users/:username", authMiddleware, adminOnly, async (req, res) => {
    try {
        // attempt to delete by username
        const deleted = await User.findOneAndDelete({ username: req.params.username });

        if (!deleted) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json({ message: "User deleted" });
    } catch {
        res.status(500).json({ error: "Failed to delete user" });
    }
});

// CHANGE PASSWORD (logged-in user)
app.put("/api/users/change-password", authMiddleware, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ error: "Missing fields" });
        }

        if (!PASSWORD_REGEX.test(newPassword)) {
            return res.status(400).json({
                error: "Password must be 8-32 characters and contain valid characters."
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        const match = await bcrypt.compare(oldPassword, user.password);
        if (!match) {
            return res.status(400).json({ error: "Incorrect password" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({ message: "Password updated" });
    } catch {
        res.status(500).json({ error: "Failed to update password" });
    }
});


// GET route for level data
app.get("/api/levels", authMiddleware, async (req, res) => {
    try {
        // fetch all level documents from MongoDB
        const levels = await Level.find();

        res.status(200).json(levels);
    } catch {
        res.status(500).json({ error: "Failed to fetch levels" });
    }
});

// GET route for a single category/level
app.get("/api/levels/:id", authMiddleware, async (req, res) => {
    try {
        // find level by MongoDB _id
        const level = await Level.findById(req.params.id);

        if (!level) {
            return res.status(404).json({ error: "Category not found" });
        }

        res.status(200).json(level);
    } catch {
        res.status(500).json({ error: "Failed to fetch level" });
    }
});

// POST route to add categories/levels
app.post("/api/levels", authMiddleware, adminOnly, async (req, res) => {
    const { category } = req.body;

    if (!category) {
        return res.status(400).json({ error: "Category is required" });
    }

    try {
        // check if category already exists (ignore case)
        const exists = await Level.findOne({
            category: { $regex: `^${category}$`, $options: "i" }
        });

        if (exists) {
            return res.status(400).json({ error: "Category already exists" });
        }

        // create new level document
        const newLevel = new Level({
            category,
            words: []
        });

        await newLevel.save();

        res.status(201).json({ message: "Category added" });
    } catch {
        res.status(500).json({ error: "Failed to add category" });
    }
});

// POST route to add words to a category/level with the given id
app.post("/api/levels/:id/words", authMiddleware, adminOnly, async (req, res) => {
    try {
        // find level by MongoDB _id
        const level = await Level.findById(req.params.id);

        if (!level) {
            return res.status(404).json({ error: "Category not found" });
        }

        const { word } = req.body;

        // regex for only uppercase letters
        if (!word || !/^[A-Z]+$/.test(word)) {
            return res.status(400).json({
                error: "Word must be uppercase letters only"
            });
        }

        // check for duplicate word
        const duplicate = level.words.includes(word);
        if (duplicate) {
            return res.status(400).json({ error: "Word already exists" });
        }

        // add word and save document
        level.words.push(word);
        await level.save();

        res.status(201).json({ message: "Word added" });
    } catch {
        res.status(500).json({ error: "Failed to add word" });
    }
});

// PATCH route to update a category name
app.patch("/api/levels/:id", authMiddleware, adminOnly, async (req, res) => {
    const { category } = req.body;

    if (!category) {
        return res.status(400).json({ error: "Category is required" });
    }

    try {
        // check if category already exists (ignore case)
        const exists = await Level.findOne({
            category: { $regex: `^${category}$`, $options: "i" }
        });

        if (exists) {
            return res.status(400).json({ error: "Category already exists" });
        }

        // update document and return new version
        const updated = await Level.findByIdAndUpdate(
            req.params.id,
            { category },
            { runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ error: "Category not found" });
        }

        res.status(200).json({ message: "Category renamed" });
    } catch (error) {
        res.status(400).json({ error: "Invalid category id" });
    }
});

// DELETE route to remove a category/level with the given id
app.delete("/api/levels/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
        // attempt to delete document by id
        const deleted = await Level.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: "Category not found" });
        }

        res.status(200).json({ message: "Category deleted" });
    } catch {
        res.status(500).json({ error: "Failed to delete category" });
    }
});

// DELETE route to remove a word from a category/level with the given id
app.delete("/api/levels/:id/words", authMiddleware, adminOnly, async (req, res) => {
    try {
        const level = await Level.findById(req.params.id);

        if (!level) {
            return res.status(404).json({ error: "Category not found" });
        }

        const { word } = req.body;

        const index = level.words.indexOf(word);

        if (index !== -1) {
            // remove word from array
            level.words.splice(index, 1);
            await level.save();
        } else {
            return res.status(404).json({ error: "Word not found" });
        }

        res.status(200).json({ message: "Word deleted" });
    } catch {
        res.status(500).json({ error: "Failed to delete word" });
    }
});

// requests at unknown routes are sent a 404
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// start server
server.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`);
});