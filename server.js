require("dotenv").config();
const express = require("express");
const { initializeAI, getAIResponse } = require("./aiService");
const { generateFibonacci, filterPrimes } = require("./utils");
const { calculateLCM, calculateHCF } = require("./math");

const app = express();
const PORT = process.env.PORT || 3000;
const EMAIL = process.env.OFFICIAL_EMAIL || "your_email@chitkara.edu.in";

app.use(express.json());

// Initialize Google Gemini API (optional - AI will fail gracefully if key missing)
try {
  initializeAI(process.env.GOOGLE_GEMINI_API_KEY);
} catch (e) {
  console.warn("AI service not initialized");
}

// Validation Middleware: Ensure POST body has exactly one key
const validatePostRequest = (req, res, next) => {
  const keys = Object.keys(req.body);
  
  // Check if exactly one key exists
  if (keys.length !== 1) {
    return res.status(400).json({ 
      is_success: false, 
      official_email: EMAIL, 
      error: "Request must contain exactly one key (fibonacci, prime, lcm, hcf, or AI)" 
    });
  }
  
  // Check if key is valid
  const key = keys[0];
  if (!["fibonacci", "prime", "lcm", "hcf", "AI"].includes(key)) {
    return res.status(400).json({ 
      is_success: false, 
      official_email: EMAIL, 
      error: "Invalid operation key. Valid keys: fibonacci, prime, lcm, hcf, AI" 
    });
  }
  
  next(); // Pass to next handler
};

// GET /health - Simple health check endpoint
app.get("/health", (req, res) => {
  res.json({ is_success: true, official_email: EMAIL });
});

// POST /bfhl - Main endpoint handling all 5 operations
app.post("/bfhl", validatePostRequest, async (req, res) => {
  const key = Object.keys(req.body)[0];
  const value = req.body[key];

  try {
    // Operation 1: Fibonacci series
    if (key === "fibonacci") {
      // Validate: must be integer between 0 and 100
      if (typeof value !== "number" || value < 0 || !Number.isInteger(value) || value > 100) {
        return res.status(400).json({ is_success: false, official_email: EMAIL, error: "fibonacci must be an integer between 0 and 100" });
      }
      return res.json({ is_success: true, official_email: EMAIL, data: generateFibonacci(value) });
    }

    // Operation 2: Prime number filter
    if (key === "prime") {
      // Validate: must be array of non-negative integers
      if (!Array.isArray(value) || !value.every(n => Number.isInteger(n) && n >= 0)) {
        return res.status(400).json({ is_success: false, official_email: EMAIL, error: "prime must be an array of non-negative integers" });
      }
      return res.json({ is_success: true, official_email: EMAIL, data: filterPrimes(value) });
    }

    // Operation 3: Least Common Multiple (LCM)
    if (key === "lcm") {
      // Validate: must be non-empty array of positive integers
      if (!Array.isArray(value) || value.length === 0 || !value.every(n => Number.isInteger(n) && n > 0)) {
        return res.status(400).json({ is_success: false, official_email: EMAIL, error: "lcm must be a non-empty array of positive integers" });
      }
      return res.json({ is_success: true, official_email: EMAIL, data: calculateLCM(value) });
    }

    // Operation 4: Highest Common Factor (HCF)
    if (key === "hcf") {
      // Validate: must be non-empty array of positive integers
      if (!Array.isArray(value) || value.length === 0 || !value.every(n => Number.isInteger(n) && n > 0)) {
        return res.status(400).json({ is_success: false, official_email: EMAIL, error: "hcf must be a non-empty array of positive integers" });
      }
      return res.json({ is_success: true, official_email: EMAIL, data: calculateHCF(value) });
    }

    
    if (key === "AI") {

      if (typeof value !== "string" || value.trim().length === 0 || value.length > 500) {
        return res.status(400).json({ is_success: false, official_email: EMAIL, error: "AI must be a non-empty string (max 500 chars)" });
      }
      try {
        const data = await getAIResponse(value);
        return res.json({ is_success: true, official_email: EMAIL, data });
      } catch (e) {
        return res.status(503).json({ is_success: false, official_email: EMAIL, error: "AI service unavailable" });
      }
    }
  } catch (error) {
    return res.status(500).json({ is_success: false, official_email: EMAIL, error: "Internal server error" });
  }
});


app.use((req, res) => {
  res.status(404).json({ is_success: false, official_email: EMAIL, error: "Endpoint not found" });
});

app.use((err, req, res, next) => {
  res.status(500).json({ is_success: false, official_email: EMAIL, error: "Internal server error" });
});


app.listen(3000, () => {
  console.log("server running");
});

module.exports = app;
