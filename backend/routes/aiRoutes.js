const express = require("express");
const OpenAI = require("openai");

const router = express.Router();

// ============================================================
// OPENAI
// ============================================================

if (!process.env.OPENAI_API_KEY) {
  console.warn(
    "WARNING: OPENAI_API_KEY is missing from .env"
  );
}

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

// ============================================================
// ALLOWED CATEGORIES
// ============================================================

const CATEGORIES = [
  "Fresh Vegetables",
  "Fresh Fruits",
  "Dairy Products",
  "Organic Products",
  "Other",
];

// ============================================================
// PRODUCT DETECTION
//
// POST /api/ai/detect-product
// ============================================================

router.post(
  "/detect-product",
  async (req, res) => {
    try {
      // --------------------------------------------------------
      // CHECK OPENAI
      // --------------------------------------------------------

      if (!openai) {
        return res.status(500).json({
          success: false,
          message:
            "OPENAI_API_KEY is missing from the backend .env file.",
        });
      }

      // --------------------------------------------------------
      // GET IMAGE
      // --------------------------------------------------------

      const { image } = req.body;

      if (!image) {
        return res.status(400).json({
          success: false,
          message:
            "Product image is required.",
        });
      }

      // --------------------------------------------------------
      // CHECK IMAGE FORMAT
      // --------------------------------------------------------

      if (
        typeof image !== "string" ||
        !image.startsWith("data:image/")
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid image format. Please capture a valid image.",
        });
      }

      // --------------------------------------------------------
      // AI PROMPT
      // --------------------------------------------------------

      const prompt = `
You are an AI product identification system for a farmer marketplace called Bedra FarmHub.

Analyze the uploaded image carefully.

Your job is to identify the MAIN agricultural or food product visible in the image.

Examples:
- tomato
- potato
- onion
- carrot
- banana
- mango
- apple
- orange
- milk
- curd
- cheese
- egg
- rice
- wheat
- coconut

IMPORTANT RULES:

1. Identify the actual visible product.
2. Do not guess based on text outside the image.
3. If the image clearly shows tomatoes, return "Tomato".
4. If the image clearly shows bananas, return "Banana".
5. If the image clearly shows milk, return "Milk".
6. If multiple products are visible, identify the main/primary product.
7. Do NOT claim that a product is organic only because it looks natural.
8. Use "Organic Products" only if the image clearly contains an organic label/package or the product is explicitly identified as organic.
9. Use one of these categories ONLY:

Fresh Vegetables
Fresh Fruits
Dairy Products
Organic Products
Other

10. Return confidence as a number from 0 to 1.
11. If the product cannot be identified reliably, use "Other".
12. Return ONLY valid JSON.
13. Do not use markdown.
14. Do not include explanations outside JSON.

Return exactly this structure:

{
  "detected": true,
  "productName": "Tomato",
  "category": "Fresh Vegetables",
  "confidence": 0.95,
  "icon": "🍅",
  "description": "The image clearly shows fresh red tomatoes.",
  "reason": "The visible shape, color and structure are consistent with tomatoes."
}
`;

      // --------------------------------------------------------
      // CALL OPENAI
      // --------------------------------------------------------

      let response;

      try {
        response =
          await openai.responses.create({
            model: "gpt-5.6-luna",

            input: [
              {
                role: "user",

                content: [
                  {
                    type: "input_text",
                    text: prompt,
                  },

                  {
                    type: "input_image",
                    image_url: image,
                    detail: "high",
                  },
                ],
              },
            ],
          });
      } catch (primaryError) {
        console.error(
          "GPT-5.6-LUNA ERROR:",
          primaryError.message
        );

        // ------------------------------------------------------
        // FALLBACK MODEL
        // ------------------------------------------------------

        response =
          await openai.responses.create({
            model: "gpt-4o-mini",

            input: [
              {
                role: "user",

                content: [
                  {
                    type: "input_text",
                    text: prompt,
                  },

                  {
                    type: "input_image",
                    image_url: image,
                    detail: "high",
                  },
                ],
              },
            ],
          });
      }

      // --------------------------------------------------------
      // GET AI TEXT
      // --------------------------------------------------------

      const rawText =
        response.output_text || "";

      console.log(
        "AI RAW RESPONSE:",
        rawText
      );

      if (!rawText) {
        return res.status(500).json({
          success: false,
          message:
            "AI did not return a detection result.",
        });
      }

      // --------------------------------------------------------
      // CLEAN JSON
      // --------------------------------------------------------

      let cleanedText =
        rawText
          .replace(/```json/gi, "")
          .replace(/```/g, "")
          .trim();

      const firstBrace =
        cleanedText.indexOf("{");

      const lastBrace =
        cleanedText.lastIndexOf("}");

      if (
        firstBrace === -1 ||
        lastBrace === -1
      ) {
        console.error(
          "INVALID AI JSON:",
          cleanedText
        );

        return res.status(500).json({
          success: false,
          message:
            "AI returned an invalid detection result.",
        });
      }

      cleanedText =
        cleanedText.substring(
          firstBrace,
          lastBrace + 1
        );

      // --------------------------------------------------------
      // PARSE JSON
      // --------------------------------------------------------

      let result;

      try {
        result =
          JSON.parse(cleanedText);
      } catch (jsonError) {
        console.error(
          "AI JSON PARSE ERROR:",
          jsonError.message
        );

        return res.status(500).json({
          success: false,
          message:
            "AI returned invalid product data.",
        });
      }

      // --------------------------------------------------------
      // NORMALIZE PRODUCT NAME
      // --------------------------------------------------------

      const productName =
        typeof result.productName ===
        "string"
          ? result.productName.trim()
          : "";

      // --------------------------------------------------------
      // NORMALIZE CATEGORY
      // --------------------------------------------------------

      let category =
        typeof result.category ===
        "string"
          ? result.category.trim()
          : "Other";

      if (
        !CATEGORIES.includes(
          category
        )
      ) {
        category = "Other";
      }

      // --------------------------------------------------------
      // NORMALIZE CONFIDENCE
      // --------------------------------------------------------

      let confidence =
        Number(
          result.confidence
        );

      if (
        !Number.isFinite(
          confidence
        )
      ) {
        confidence = 0;
      }

      confidence = Math.max(
        0,
        Math.min(
          1,
          confidence
        )
      );

      // --------------------------------------------------------
      // NORMALIZE ICON
      // --------------------------------------------------------

      const icon =
        typeof result.icon ===
        "string" &&
        result.icon.trim()
          ? result.icon.trim()
          : "🌱";

      // --------------------------------------------------------
      // NORMALIZE DESCRIPTION
      // --------------------------------------------------------

      const description =
        typeof result.description ===
        "string"
          ? result.description.trim()
          : "";

      // --------------------------------------------------------
      // NORMALIZE REASON
      // --------------------------------------------------------

      const reason =
        typeof result.reason ===
        "string"
          ? result.reason.trim()
          : "";

      // --------------------------------------------------------
      // IF NOTHING DETECTED
      // --------------------------------------------------------

      if (!productName) {
        return res.status(200).json({
          success: true,

          detection: {
            detected: false,
            productName: "",
            category: "Other",
            confidence,
            icon: "🌱",
            description:
              description ||
              "The product could not be identified clearly.",
            reason:
              reason ||
              "Please capture a clearer image.",
          },
        });
      }

      // --------------------------------------------------------
      // SUCCESS
      // --------------------------------------------------------

      return res.json({
        success: true,

        detection: {
          detected:
            result.detected !== false,

          productName,

          category,

          confidence,

          icon,

          description,

          reason,
        },
      });
    } catch (error) {
      console.error(
        "AI PRODUCT DETECTION ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "AI product detection failed.",
      });
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;