import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Initialize Gemini API
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // API Routes
  app.post("/api/analyze-fridge", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Image is required" });
      }

      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

      const prompt = `
      You are an expert chef and an AI assistant helping a family with their cooking.
      Analyze the provided refrigerator image. 
      Please provide:
      1. A list of recognized ingredients with their approximate quantities.
      2. 3 menu recommendations based ONLY on these ingredients if possible.
      
      Return the result ONLY as a JSON object matching this structure exactly (do not wrap in markdown):
      {
        "ingredients": [
          { "name": "string", "amount": "string" }
        ],
        "recommendations": [
          {
            "name": "string",
            "reason": "string",
            "time": "string (e.g. 15분)",
            "difficulty": "string (e.g. 쉬움)"
          }
        ]
      }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data,
                },
              },
              { text: prompt },
            ],
          }
        ],
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText);

      res.json(result);
    } catch (error) {
      console.error("Error analyzing fridge:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  app.post("/api/check-profanity", async (req, res) => {
    try {
      const { text } = req.body;
      const prompt = `
      You are a content moderator for a family-friendly Korean app.
      Check if the following Korean text contains any profanity, slang, or inappropriate words (비속어, 은어).
      Text to check: "${text}"
      
      Respond with ONLY a JSON object matching this structure exactly:
      {
        "isClean": boolean,
        "reason": "string (empty if clean, otherwise brief reason in Korean)"
      }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText);
      res.json(result);
    } catch (error) {
      console.error("Error checking profanity:", error);
      res.status(500).json({ error: "Failed to check profanity" });
    }
  });

  app.post("/api/recommend-menus", async (req, res) => {
    try {
      const { ingredients, favoriteFood } = req.body;
      const currentMonth = new Date().getMonth() + 1;
      let season = "";
      if (currentMonth >= 3 && currentMonth <= 5) season = "봄";
      else if (currentMonth >= 6 && currentMonth <= 8) season = "여름";
      else if (currentMonth >= 9 && currentMonth <= 11) season = "가을";
      else season = "겨울";
      
      const prompt = `
      You are an expert chef. Based on these ingredients: ${JSON.stringify(ingredients)},
      recommend 3 completely NEW menus. Try to use only the available ingredients if possible.
      The current season is ${season}, so try to recommend food that fits this season.
      The user's favorite food preference is: ${favoriteFood || "없음"}. Consider this if possible.
      
      Return the result ONLY as a JSON object matching this structure exactly:
      {
        "recommendations": [
          {
            "name": "string",
            "reason": "string",
            "time": "string (e.g. 15분)",
            "difficulty": "string (e.g. 쉬움)"
          }
        ]
      }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText);

      res.json(result);
    } catch (error) {
      console.error("Error recommending menus:", error);
      res.status(500).json({ error: "Failed to recommend menus" });
    }
  });

  app.post("/api/generate-recipe", async (req, res) => {
    try {
      const { menuName, ingredients, preferences } = req.body;
      
      const prompt = `
      You are an expert chef. Create a detailed recipe for "${menuName}" using some of these available ingredients: ${JSON.stringify(ingredients)}.
      The user has specified these taste preferences (1 to 5 scale, 5 being strongest):
      - Saltiness (염도): ${preferences.salty}
      - Sweetness (당도): ${preferences.sweet}
      - Spiciness (매운 정도): ${preferences.spicy}
      
      Adjust the seasoning amounts (조미료 양) to match these preferences exactly.
      
      Return the result ONLY as a JSON object matching this structure exactly:
      {
        "time": "string (e.g. 20분)",
        "difficulty": "string (e.g. 보통)",
        "ingredients": [{ "name": "string", "amount": "string" }],
        "seasonings": [{ "name": "string", "amount": "string" }],
        "missingIngredients": [{ "name": "string" }],
        "steps": ["string", "string"]
      }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText);

      res.json(result);
    } catch (error) {
      console.error("Error generating recipe:", error);
      res.status(500).json({ error: "Failed to generate recipe" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
