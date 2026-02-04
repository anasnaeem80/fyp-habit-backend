const express = require("express");
const cors = require("cors");
// const admin = require("firebase-admin");

require("dotenv").config();
const connectDB = require("./config/db");

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

// Initialize Firebase Admin with environment variables
// admin.initializeApp({
//   credential: admin.credential.cert({
//     type: process.env.FIREBASE_TYPE,
//     project_id: process.env.FIREBASE_PROJECT_ID,
//     private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
//     private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
//     client_email: process.env.FIREBASE_CLIENT_EMAIL,
//     client_id: process.env.FIREBASE_CLIENT_ID,
//     auth_uri: process.env.FIREBASE_AUTH_URI,
//     token_uri: process.env.FIREBASE_TOKEN_URI,
//     auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL,
//     client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL,
//   }),
// });

// const db = admin.firestore();

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "DeepMotive Server is running",
    database: "Firebase Firestore",
    timestamp: new Date().toISOString(),
  });
});

// Habits API endpoints
app.get("/api/habits", async (req, res) => {
  try {
    const habitsRef = db.collection("habits");
    const snapshot = await habitsRef.orderBy("createdAt", "desc").get();
    const habits = [];
    snapshot.forEach((doc) => {
      habits.push({ id: doc.id, ...doc.data() });
    });
    res.json(habits);
  } catch (error) {
    console.error("Error fetching habits:", error);
    res.status(500).json({ error: "Failed to fetch habits" });
  }
});

app.post("/api/habits", async (req, res) => {
  try {
    const habitData = {
      ...req.body,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      completion: Array(7).fill(false),
      currentStreak: 0,
      longestStreak: 0,
    };

    const docRef = await db.collection("habits").add(habitData);
    res.status(201).json({ id: docRef.id, ...habitData });
  } catch (error) {
    console.error("Error creating habit:", error);
    res.status(500).json({ error: "Failed to create habit" });
  }
});

app.put("/api/habits/:id", async (req, res) => {
  try {
    const habitRef = db.collection("habits").doc(req.params.id);
    await habitRef.update({
      ...req.body,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ message: "Habit updated successfully" });
  } catch (error) {
    console.error("Error updating habit:", error);
    res.status(500).json({ error: "Failed to update habit" });
  }
});

app.delete("/api/habits/:id", async (req, res) => {
  try {
    await db.collection("habits").doc(req.params.id).delete();
    res.json({ message: "Habit deleted successfully" });
  } catch (error) {
    console.error("Error deleting habit:", error);
    res.status(500).json({ error: "Failed to delete habit" });
  }
});

// Challenges API endpoints
app.get("/api/challenges", async (req, res) => {
  try {
    const challengesRef = db.collection("challenges");
    const snapshot = await challengesRef.orderBy("createdAt", "desc").get();
    const challenges = [];
    snapshot.forEach((doc) => {
      challenges.push({ id: doc.id, ...doc.data() });
    });
    res.json(challenges);
  } catch (error) {
    console.error("Error fetching challenges:", error);
    res.status(500).json({ error: "Failed to fetch challenges" });
  }
});

app.post("/api/challenges", async (req, res) => {
  try {
    const challengeData = {
      ...req.body,
      progress: 0,
      completed: false,
      joined: false,
      participants: 1,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("challenges").add(challengeData);
    res.status(201).json({ id: docRef.id, ...challengeData });
  } catch (error) {
    console.error("Error creating challenge:", error);
    res.status(500).json({ error: "Failed to create challenge" });
  }
});

// Journal API endpoints
app.get("/api/journal", async (req, res) => {
  try {
    const journalRef = db.collection("journal");
    const snapshot = await journalRef.orderBy("createdAt", "desc").get();
    const entries = [];
    snapshot.forEach((doc) => {
      entries.push({ id: doc.id, ...doc.data() });
    });
    res.json(entries);
  } catch (error) {
    console.error("Error fetching journal entries:", error);
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
});

app.post("/api/journal", async (req, res) => {
  try {
    const entryData = {
      ...req.body,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("journal").add(entryData);
    res.status(201).json({ id: docRef.id, ...entryData });
  } catch (error) {
    console.error("Error creating journal entry:", error);
    res.status(500).json({ error: "Failed to create journal entry" });
  }
});

// Analytics API endpoint
app.get("/api/analytics", async (req, res) => {
  try {
    const habitsRef = db.collection("habits");
    const snapshot = await habitsRef.get();
    const habits = [];
    snapshot.forEach((doc) => {
      habits.push({ id: doc.id, ...doc.data() });
    });

    const stats = {
      totalHabits: habits.length,
      completedToday: 0,
      averageCompletion: 0,
      bestStreak: 0,
    };

    if (habits.length > 0) {
      const today = new Date().getDay();
      stats.completedToday = habits.filter((h) => h.completion[today]).length;

      const totalCompletion = habits.reduce((sum, habit) => {
        const completed = habit.completion.filter(Boolean).length;
        return sum + completed / habit.completion.length;
      }, 0);

      stats.averageCompletion = Math.round(
        (totalCompletion / habits.length) * 100
      );
      stats.bestStreak = Math.max(...habits.map((h) => h.currentStreak), 0);
    }

    res.json(stats);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});
