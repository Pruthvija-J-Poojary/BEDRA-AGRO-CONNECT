import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import "./ChatBot.css";

const API_BASE =
  "http://localhost:5000/api";

// ============================================================
// ADMIN EMAIL
// ============================================================

const ADMIN_EMAIL =
  "admin@bedrafarmhub.com";


function ChatBot() {
  const [isOpen, setIsOpen] =
    useState(false);

  const [chatMode, setChatMode] =
    useState("bot");

  const [messages, setMessages] =
    useState([
      {
        id: "welcome",

        sender: "bot",

        text:
          "Hello! 👋 Welcome to Bedra FarmHub. How can I help you?",
      },
    ]);

  const [input, setInput] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const messagesEndRef =
    useRef(null);

  // ==========================================================
  // GET USER
  // ==========================================================

  const getUser = () => {
    try {
      const userData =
        localStorage.getItem(
          "user"
        );

      if (!userData) {
        return null;
      }

      return JSON.parse(
        userData
      );
    } catch (error) {
      console.error(
        "Failed to read user:",
        error
      );

      return null;
    }
  };

  // ==========================================================
  // GET CUSTOMER ID
  // ==========================================================

  const getCustomerId = () => {
    const user = getUser();

    return String(
      user?._id ||
        user?.id ||
        user?.userId ||
        user?.email ||
        "guest"
    );
  };

  // ==========================================================
  // GET CUSTOMER NAME
  // ==========================================================

  const getCustomerName = () => {
    const user = getUser();

    return (
      user?.fullName ||
      user?.name ||
      user?.email ||
      "Customer"
    );
  };

  // ==========================================================
  // GET CUSTOMER EMAIL
  // ==========================================================

  const getCustomerEmail = () => {
    const user = getUser();

    return user?.email || "";
  };

  // ==========================================================
  // CONVERSATION ID
  // ==========================================================

  const getConversationId = () => {
    const customerId =
      getCustomerId().replace(
        /[^a-zA-Z0-9_-]/g,
        "_"
      );

    return `customer_${customerId}_admin`;
  };

  // ==========================================================
  // SCROLL
  // ==========================================================

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }, 50);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ==========================================================
  // LOAD ADMIN CHAT
  // ==========================================================

  const loadAdminChat =
    async () => {
      try {
        const conversationId =
          getConversationId();

        const response =
          await fetch(
            `${API_BASE}/chat/user/${encodeURIComponent(
              conversationId
            )}`
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          console.error(
            "Failed to load chat:",
            data
          );

          return;
        }

        const formattedMessages =
          (data.messages || []).map(
            (message) => ({
              id:
                message._id,

              sender:
                message.senderRole ===
                "admin"
                  ? "admin"
                  : "user",

              text:
                message.message,

              createdAt:
                message.createdAt,
            })
          );

        setMessages(
          formattedMessages
        );
      } catch (error) {
        console.error(
          "Load admin chat error:",
          error
        );
      }
    };

  // ==========================================================
  // OPEN ADMIN CHAT
  // ==========================================================

  const openAdminChat =
    async () => {
      setChatMode("admin");

      await loadAdminChat();
    };

  // ==========================================================
  // ADMIN CHAT POLLING
  // ==========================================================

  useEffect(() => {
    if (
      !isOpen ||
      chatMode !== "admin"
    ) {
      return;
    }

    loadAdminChat();

    const interval =
      setInterval(() => {
        loadAdminChat();
      }, 3000);

    return () => {
      clearInterval(
        interval
      );
    };
  }, [
    isOpen,
    chatMode,
  ]);

  // ==========================================================
  // SEND BOT MESSAGE
  // ==========================================================

  const sendBotMessage =
    async (messageText) => {
      try {
        const response =
          await fetch(
            `${API_BASE}/chat`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                message:
                  messageText,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.message ||
              "Chatbot request failed"
          );
        }

        setMessages(
          (previous) => [
            ...previous,
            {
              id:
                `bot-${Date.now()}`,

              sender: "bot",

              text:
                data.reply,
            },
          ]
        );
      } catch (error) {
        console.error(
          "Bot error:",
          error
        );

        setMessages(
          (previous) => [
            ...previous,
            {
              id:
                `bot-error-${Date.now()}`,

              sender: "bot",

              text:
                "Sorry, I couldn't connect to Bedra Assistant.",
            },
          ]
        );
      }
    };

  // ==========================================================
  // SEND ADMIN MESSAGE
  // ==========================================================

  const sendAdminMessage =
    async (messageText) => {
      const customerId =
        getCustomerId();

      const customerName =
        getCustomerName();

      const customerEmail =
        getCustomerEmail();

      const conversationId =
        getConversationId();

      try {
        const response =
          await fetch(
            `${API_BASE}/chat/send`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                conversationId,

                senderId:
                  customerId,

                senderName:
                  customerName,

                senderRole:
                  "user",

                customerEmail,

                message:
                  messageText,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.message ||
              "Failed to send message"
          );
        }

        await loadAdminChat();
      } catch (error) {
        console.error(
          "Admin message error:",
          error
        );

        setMessages(
          (previous) => [
            ...previous,
            {
              id:
                `error-${Date.now()}`,

              sender: "bot",

              text:
                "Your message could not be sent to Admin.",
            },
          ]
        );
      }
    };

  // ==========================================================
  // SEND MESSAGE
  // ==========================================================

  const sendMessage =
    async () => {
      const messageText =
        input.trim();

      if (
        !messageText ||
        loading
      ) {
        return;
      }

      setInput("");

      setMessages(
        (previous) => [
          ...previous,
          {
            id:
              `local-${Date.now()}`,

            sender: "user",

            text:
              messageText,
          },
        ]
      );

      setLoading(true);

      try {
        if (
          chatMode === "admin"
        ) {
          await sendAdminMessage(
            messageText
          );
        } else {
          await sendBotMessage(
            messageText
          );
        }
      } finally {
        setLoading(false);
      }
    };

  // ==========================================================
  // ENTER KEY
  // ==========================================================

  const handleKeyDown =
    (event) => {
      if (
        event.key === "Enter" &&
        !event.shiftKey
      ) {
        event.preventDefault();

        sendMessage();
      }
    };

  // ==========================================================
  // BACK TO BOT
  // ==========================================================

  const backToBot = () => {
    setChatMode("bot");

    setMessages([
      {
        id: "welcome",

        sender: "bot",

        text:
          "Hello! 👋 Welcome back to Bedra FarmHub. How can I help you?",
      },
    ]);
  };

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <>
      {/* ======================================================
          FLOATING CHAT BUTTON
      ====================================================== */}

      {!isOpen && (
        <button
          className="chatbot-floating-button"
          onClick={() =>
            setIsOpen(true)
          }
          aria-label="Open chat"
        >
          💬
        </button>
      )}

      {/* ======================================================
          CHAT WINDOW
      ====================================================== */}

      {isOpen && (
        <div className="chatbot-container">

          {/* HEADER */}
          <div className="chatbot-header">

            <div className="chatbot-title">

              <strong>
                {chatMode ===
                "admin"
                  ? "💬 Chat with Admin"
                  : " Bedra Assistant"}
              </strong>

              {chatMode ===
                "admin" && (
                <small>
                  {ADMIN_EMAIL}
                </small>
              )}

            </div>

            <button
              className="chatbot-close"
              onClick={() =>
                setIsOpen(false)
              }
            >
              ×
            </button>

          </div>

          {/* ==================================================
              MESSAGES
          ================================================== */}

          <div className="chatbot-messages">

            {messages.map(
              (message) => (
                <div
                  key={
                    message.id
                  }
                  className={`chat-message ${message.sender}`}
                >
                  <div className="chat-message-bubble">
                    {message.text}
                  </div>
                </div>
              )
            )}

            {loading && (
              <div className="chat-message bot">
                <div className="chat-message-bubble">
                  Typing...
                </div>
              </div>
            )}

            <div
              ref={
                messagesEndRef
              }
            />

          </div>

          {/* ==================================================
              OPTIONS
          ================================================== */}

          <div className="chatbot-options">

            {chatMode ===
              "bot" && (
              <button
                onClick={
                  openAdminChat
                }
              >
                💬 Chat with Admin
              </button>
            )}

            {chatMode ===
              "admin" && (
              <button
                onClick={
                  backToBot
                }
              >
                 Back to Bedra Assistant
              </button>
            )}

          </div>

          {/* ==================================================
              INPUT
          ================================================== */}

          <div className="chatbot-input-area">

            <input
              type="text"
              value={input}
              onChange={(event) =>
                setInput(
                  event.target.value
                )
              }
              onKeyDown={
                handleKeyDown
              }
              placeholder={
                chatMode ===
                "admin"
                  ? "Message Admin..."
                  : "Ask Bedra Assistant..."
              }
              disabled={loading}
            />

            <button
              onClick={
                sendMessage
              }
              disabled={
                loading ||
                !input.trim()
              }
            >
              ➤
            </button>

          </div>

        </div>
      )}
    </>
  );
}

export default ChatBot;