const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const ChatMessage = require("../models/ChatMessage");

// ============================================================
// ADMIN EMAIL
// ============================================================

const ADMIN_EMAIL = "admin@bedrafarmhub.com";

// ============================================================
// AIML FILE
// ============================================================

const AIML_FILE = path.join(
  __dirname,
  "../chatbot/bedra.aiml"
);

// ============================================================
// NORMALIZE TEXT
// ============================================================

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[?!.,]/g, "")
    .replace(/\s+/g, " ");
}

// ============================================================
// LOAD AIML FILE
// ============================================================

function loadAIML() {
  try {
    if (!fs.existsSync(AIML_FILE)) {
      console.error(
        "AIML file not found:",
        AIML_FILE
      );

      return [];
    }

    const content = fs.readFileSync(
      AIML_FILE,
      "utf8"
    );

    const categories = [];

    const categoryRegex =
      /<category>([\s\S]*?)<\/category>/gi;

    let match;

    while (
      (match = categoryRegex.exec(content)) !== null
    ) {
      const block = match[1];

      const patternMatch =
        block.match(
          /<pattern>([\s\S]*?)<\/pattern>/i
        );

      const templateMatch =
        block.match(
          /<template>([\s\S]*?)<\/template>/i
        );

      if (
        patternMatch &&
        templateMatch
      ) {
        const pattern =
          normalizeText(
            patternMatch[1]
          );

        const template =
          templateMatch[1]
            .replace(
              /<[^>]+>/g,
              " "
            )
            .replace(
              /\s+/g,
              " "
            )
            .trim();

        categories.push({
          pattern,
          template,
        });
      }
    }

    console.log(
      `Loaded ${categories.length} AIML categories.`
    );

    return categories;
  } catch (error) {
    console.error(
      "AIML loading error:",
      error
    );

    return [];
  }
}

const aimlCategories =
  loadAIML();

// ============================================================
// GET BOT RESPONSE
// ============================================================

function getBotResponse(message) {
  const input =
    normalizeText(message);

  if (!input) {
    return "Please enter a message.";
  }

  // ----------------------------------------------------------
  // EXACT MATCH
  // ----------------------------------------------------------

  const exactMatch =
    aimlCategories.find(
      (item) =>
        item.pattern === input
    );

  if (exactMatch) {
    return exactMatch.template;
  }

  // ----------------------------------------------------------
  // WORD MATCH
  // ----------------------------------------------------------

  const inputWords =
    input.split(" ");

  let bestMatch = null;
  let bestScore = 0;

  aimlCategories.forEach(
    (item) => {
      if (
        !item.pattern ||
        item.pattern === "*"
      ) {
        return;
      }

      const patternWords =
        item.pattern.split(" ");

      let score = 0;

      patternWords.forEach(
        (word) => {
          if (
            inputWords.includes(
              word
            )
          ) {
            score++;
          }
        }
      );

      if (
        score > bestScore
      ) {
        bestScore = score;
        bestMatch = item;
      }
    }
  );

  if (
    bestMatch &&
    bestScore > 0
  ) {
    return bestMatch.template;
  }

  return (
    "I'm sorry, I couldn't understand that. " +
    "You can ask me about Bedra Aro Connect, products, " +
    "farmers, orders, payment, delivery, or chat with Admin."
  );
}

// ============================================================
// POST /api/chat
// BEDRA ASSISTANT
// ============================================================

router.post("/", async (req, res) => {
  try {
    const {
      message,
    } = req.body;

    if (
      !message ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Message is required.",
      });
    }

    const reply =
      getBotResponse(message);

    return res.json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error(
      "Bedra chatbot error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to process chatbot message.",
    });
  }
});

// ============================================================
// POST /api/chat/send
// CUSTOMER / ADMIN MESSAGE
// ============================================================

router.post(
  "/send",
  async (req, res) => {
    try {
      const {
        conversationId,
        senderId,
        senderName,
        senderRole,
        message,
        customerEmail,
      } = req.body;

      // ------------------------------------------------------
      // VALIDATION
      // ------------------------------------------------------

      if (
        !conversationId ||
        !senderId ||
        !senderName ||
        !senderRole ||
        !message
      ) {
        return res.status(400).json({
          success: false,
          message:
            "conversationId, senderId, senderName, senderRole and message are required.",
        });
      }

      // ------------------------------------------------------
      // ONLY CUSTOMER AND ADMIN
      // ------------------------------------------------------

      if (
        senderRole !== "user" &&
        senderRole !== "admin"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Only customer and admin chat is allowed.",
        });
      }

      // ------------------------------------------------------
      // SAVE MESSAGE
      // ------------------------------------------------------

      const chatMessage =
        await ChatMessage.create({
          conversationId,

          senderId,

          senderName,

          senderRole,

          customerEmail:
            customerEmail || "",

          adminEmail:
            ADMIN_EMAIL,

          message:
            message.trim(),

          // Admin messages are already considered read.
          // Customer messages start unread.
          read:
            senderRole ===
            "admin",
        });

      return res.status(201).json({
        success: true,
        message:
          "Message sent successfully.",

        chatMessage,
      });
    } catch (error) {
      console.error(
        "Send chat message error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to send chat message.",
      });
    }
  }
);

// ============================================================
// GET /api/chat/user/:conversationId
// CUSTOMER LOADS HIS/HER ADMIN CHAT
// ============================================================

router.get(
  "/user/:conversationId",
  async (req, res) => {
    try {
      const {
        conversationId,
      } = req.params;

      const messages =
        await ChatMessage.find({
          conversationId,

          adminEmail:
            ADMIN_EMAIL,
        })
          .sort({
            createdAt: 1,
          })
          .lean();

      return res.json({
        success: true,
        messages,
      });
    } catch (error) {
      console.error(
        "Get customer chat error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to load customer chat.",
      });
    }
  }
);

// ============================================================
// GET /api/chat/admin/conversations
// ADMIN LOADS ALL CUSTOMER CONVERSATIONS
// ============================================================

router.get(
  "/admin/conversations",
  async (req, res) => {
    try {
      const messages =
        await ChatMessage.find({
          adminEmail:
            ADMIN_EMAIL,
        })
          .sort({
            createdAt: -1,
          })
          .lean();

      const conversationMap =
        new Map();

      for (
        const message of messages
      ) {
        if (
          !conversationMap.has(
            message.conversationId
          )
        ) {
          conversationMap.set(
            message.conversationId,
            {
              conversationId:
                message.conversationId,

              customerId:
                message.senderRole ===
                "user"
                  ? message.senderId
                  : "",

              customerName:
                message.senderRole ===
                "user"
                  ? message.senderName
                  : "",

              customerEmail:
                message.customerEmail ||
                "",

              lastMessage:
                message.message,

              lastMessageTime:
                message.createdAt,

              unreadCount: 0,
            }
          );
        }

        const conversation =
          conversationMap.get(
            message.conversationId
          );

        // Count unread customer messages
        if (
          message.senderRole ===
            "user" &&
          message.read === false
        ) {
          conversation.unreadCount++;
        }
      }

      const conversations =
        Array.from(
          conversationMap.values()
        );

      return res.json({
        success: true,
        conversations,
      });
    } catch (error) {
      console.error(
        "Get admin conversations error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to load admin conversations.",
      });
    }
  }
);

// ============================================================
// GET /api/chat/admin/conversation/:conversationId
// ADMIN LOADS ONE CUSTOMER CHAT
// ============================================================

router.get(
  "/admin/conversation/:conversationId",
  async (req, res) => {
    try {
      const {
        conversationId,
      } = req.params;

      const messages =
        await ChatMessage.find({
          conversationId,

          adminEmail:
            ADMIN_EMAIL,
        })
          .sort({
            createdAt: 1,
          })
          .lean();

      return res.json({
        success: true,
        messages,
      });
    } catch (error) {
      console.error(
        "Get admin conversation error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to load conversation.",
      });
    }
  }
);

// ============================================================
// PATCH /api/chat/admin/read/:conversationId
// MARK CUSTOMER MESSAGES AS READ
// ============================================================

router.patch(
  "/admin/read/:conversationId",
  async (req, res) => {
    try {
      const {
        conversationId,
      } = req.params;

      await ChatMessage.updateMany(
        {
          conversationId,

          senderRole: "user",

          adminEmail:
            ADMIN_EMAIL,

          read: false,
        },

        {
          $set: {
            read: true,
          },
        }
      );

      return res.json({
        success: true,
        message:
          "Messages marked as read.",
      });
    } catch (error) {
      console.error(
        "Mark messages read error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to mark messages as read.",
      });
    }
  }
);

module.exports = router;