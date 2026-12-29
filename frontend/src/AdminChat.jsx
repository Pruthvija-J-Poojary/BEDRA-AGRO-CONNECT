import React, {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "./Admindashboard.css";
import "./AdminChat.css";

const API_BASE = "http://localhost:5000/api";

function AdminChat() {
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] =
    useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);

  /*
  ==========================================================
  GET ADMIN TOKEN
  ==========================================================
  */

  const getAdminToken = () => {
    return (
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token") ||
      ""
    );
  };

  /*
  ==========================================================
  LOAD CONVERSATIONS
  ==========================================================
  */

  const loadConversations = async () => {
    try {
      const token = getAdminToken();

      const response = await fetch(
        `${API_BASE}/chat/admin/conversations`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to load conversations."
        );
      }

      setConversations(
        Array.isArray(data.conversations)
          ? data.conversations
          : []
      );
    } catch (error) {
      console.error(
        "Load conversations error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  /*
  ==========================================================
  LOAD SELECTED CHAT
  ==========================================================
  */

  const loadMessages = async (
    conversationId,
    showLoader = false
  ) => {
    if (!conversationId) {
      return;
    }

    try {
      if (showLoader) {
        setMessagesLoading(true);
      }

      const token = getAdminToken();

      const response = await fetch(
        `${API_BASE}/chat/admin/conversation/${encodeURIComponent(
          conversationId
        )}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to load messages."
        );
      }

      setMessages(
        Array.isArray(data.messages)
          ? data.messages
          : []
      );

      /*
      ------------------------------------------------------
      MARK CONVERSATION AS READ
      ------------------------------------------------------
      */

      await fetch(
        `${API_BASE}/chat/admin/read/${encodeURIComponent(
          conversationId
        )}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );
    } catch (error) {
      console.error(
        "Load messages error:",
        error
      );
    } finally {
      setMessagesLoading(false);
    }
  };

  /*
  ==========================================================
  SELECT CONVERSATION
  ==========================================================
  */

  const selectConversation = async (
    conversation
  ) => {
    setSelectedConversation(conversation);
    setMessages([]);

    await loadMessages(
      conversation.conversationId,
      true
    );

    await loadConversations();
  };

  /*
  ==========================================================
  SEND ADMIN MESSAGE
  ==========================================================
  */

  const sendMessage = async () => {
    if (
      !input.trim() ||
      !selectedConversation
    ) {
      return;
    }

    const adminMessage = input.trim();

    setInput("");

    try {
      const token = getAdminToken();

      const response = await fetch(
        `${API_BASE}/chat/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },

          body: JSON.stringify({
            conversationId:
              selectedConversation.conversationId,

            senderId: "admin",

            senderName: "Admin",

            senderRole: "admin",

            message: adminMessage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to send message."
        );
      }

      await loadMessages(
        selectedConversation.conversationId
      );

      await loadConversations();
    } catch (error) {
      console.error(
        "Send admin message error:",
        error
      );

      setInput(adminMessage);
    }
  };

  /*
  ==========================================================
  ENTER KEY
  ==========================================================
  */

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      sendMessage();
    }
  };

  /*
  ==========================================================
  INITIAL LOAD + POLLING
  ==========================================================
  */

  useEffect(() => {
    loadConversations();

    const interval = setInterval(() => {
      loadConversations();

      if (selectedConversation) {
        loadMessages(
          selectedConversation.conversationId
        );
      }
    }, 3000);

    return () => {
      clearInterval(interval);
    };
  }, [selectedConversation]);

  /*
  ==========================================================
  FORMAT TIME
  ==========================================================
  */

  const formatTime = (date) => {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (
      Number.isNaN(parsedDate.getTime())
    ) {
      return "";
    }

    return parsedDate.toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  /*
  ==========================================================
  FORMAT DATE
  ==========================================================
  */

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (
      Number.isNaN(parsedDate.getTime())
    ) {
      return "";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  /*
  ==========================================================
  LOGOUT
  ==========================================================
  */

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    localStorage.removeItem("admin_logged_in");
    localStorage.removeItem("token");

    navigate("/", {
      replace: true,
    });
  };

  /*
  ==========================================================
  RENDER
  ==========================================================
  */

  return (
    <div className="admin-chat-page">

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside className="admin-chat-sidebar">

        {/* BRAND */}

        <div className="admin-chat-brand">

          

          <div className="admin-chat-brand-text">
            <h2>BEDRA</h2>

            <p>Agro Connect</p>

            <span>Admin Dashboard</span>
          </div>

        </div>

        {/* ==================================================
            NAVIGATION
        ================================================== */}

        <nav className="admin-chat-nav">

          {/* DASHBOARD */}

          <button
            type="button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
           

            <span>
              Dashboard
            </span>
          </button>

          {/* USERS */}

          <button
            type="button"
            onClick={() =>
              navigate("/total-users")
            }
          >
           

            <span>
              Users
            </span>
          </button>

          {/* FARMERS */}

          <button
            type="button"
            onClick={() =>
              navigate("/total-farmers")
            }
          >
            

            <span>
              Farmers
            </span>
          </button>

          {/* PRODUCTS */}

          <button
            type="button"
            onClick={() =>
              navigate("/products")
            }
          >
            

            <span>
              Products
            </span>
          </button>

          {/* ORDERS */}

          <button
            type="button"
            onClick={() =>
              navigate("/orders")
            }
          >
           

            <span>
              Orders
            </span>
          </button>

          {/* REPORTS */}

          <button
            type="button"
            onClick={() =>
              navigate("/reports")
            }
          >
            

            <span>
              Reports
            </span>
          </button>

          {/* CUSTOMER MESSAGES */}

          <button
            type="button"
            className="active customer-message-nav"
            onClick={() =>
              navigate("/admin-chat")
            }
          >
            

            <span>
              Customer Messages
            </span>
          </button>

        </nav>

        {/* LOGOUT */}

        <div className="admin-chat-sidebar-bottom">

          <button
            type="button"
            className="admin-chat-logout"
            onClick={handleLogout}
          >
            

            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main className="admin-chat-main">

        {/* ==================================================
            HEADER
        ================================================== */}

        <header className="admin-chat-header">

          <div className="admin-chat-header-content">

            <p className="admin-chat-eyebrow">
              ADMIN MANAGEMENT
            </p>

            <h1>
              Customer Messages
            </h1>

            <span>
              Communicate directly with
              Bedra Agro Connect customers.
            </span>

          </div>

          <div className="admin-chat-profile">

            <div className="admin-chat-avatar">
              AD
            </div>

            <div className="admin-chat-profile-text">

              <strong>
                Admin
              </strong>

              <span>
                Administrator
              </span>

            </div>

          </div>

        </header>

        {/* ==================================================
            CONTENT
        ================================================== */}

        <section className="admin-chat-content">

          {/* SECTION HEADER */}

          <div className="admin-chat-section-header">

            <div>

              <p>
                CUSTOMER SUPPORT
              </p>

              <h2>
                Customer Conversations
              </h2>

              <span>
                View and reply to customer
                conversations.
              </span>

            </div>

            <button
              type="button"
              className="admin-chat-refresh"
              onClick={() => {
                loadConversations();

                if (selectedConversation) {
                  loadMessages(
                    selectedConversation.conversationId
                  );
                }
              }}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>

          {/* ==================================================
              CHAT BOX
          ================================================== */}

          <div className="admin-chat-box">

            {/* ==================================================
                CONVERSATION LIST
            ================================================== */}

            <div className="admin-chat-conversations">

              <div className="chat-list-header">

                <h3>
                  Conversations
                </h3>

                <p>
                  {conversations.length}{" "}
                  customer
                  {conversations.length !== 1
                    ? "s"
                    : ""}
                </p>

              </div>

              <div className="conversation-list">

                {loading ? (
                  <div className="empty-chat">
                    Loading conversations...
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="empty-chat">

                    <div className="empty-chat-icon">
                      M
                    </div>

                    <strong>
                      No messages yet
                    </strong>

                    <p>
                      Customer conversations
                      will appear here.
                    </p>

                  </div>
                ) : (
                  conversations.map(
                    (conversation) => (
                      <button
                        type="button"
                        key={
                          conversation.conversationId
                        }
                        className={`conversation-item ${
                          selectedConversation
                            ?.conversationId ===
                          conversation.conversationId
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          selectConversation(
                            conversation
                          )
                        }
                      >

                        <div className="conversation-avatar">
                          C
                        </div>

                        <div className="conversation-info">

                          <div className="conversation-top">

                            <strong>
                              {
                                conversation.customerName ||
                                "Customer"
                              }
                            </strong>

                            {conversation.unread >
                              0 && (
                              <span className="unread-count">
                                {
                                  conversation.unread
                                }
                              </span>
                            )}

                          </div>

                          <p>
                            {
                              conversation.lastMessage ||
                              "No messages"
                            }
                          </p>

                          <small>
                            {formatDate(
                              conversation.updatedAt
                            )}
                          </small>

                        </div>

                      </button>
                    )
                  )
                )}

              </div>

            </div>

            {/* ==================================================
                CHAT WINDOW
            ================================================== */}

            <div className="admin-chat-window">

              {!selectedConversation ? (
                <div className="chat-empty-state">

                  <div className="empty-state-icon">
                    M
                  </div>

                  <h2>
                    Customer Support
                  </h2>

                  <p>
                    Select a customer
                    conversation to start
                    chatting.
                  </p>

                </div>
              ) : (
                <>

                  {/* CHAT HEADER */}

                  <div className="admin-window-header">

                    <div className="customer-avatar">
                      C
                    </div>

                    <div>

                      <h3>
                        {
                          selectedConversation.customerName ||
                          "Customer"
                        }
                      </h3>

                      <span>
                        Customer
                      </span>

                    </div>

                  </div>

                  {/* MESSAGES */}

                  <div className="admin-messages">

                    {messagesLoading ? (
                      <div className="chat-loading">
                        Loading messages...
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="chat-loading">
                        No messages in this
                        conversation.
                      </div>
                    ) : (
                      messages.map(
                        (message) => (
                          <div
                            key={
                              message._id
                            }
                            className={`admin-message-row ${
                              message.senderRole ===
                              "admin"
                                ? "admin"
                                : "customer"
                            }`}
                          >

                            <div className="admin-message-bubble">

                              <span className="message-sender">
                                {
                                  message.senderName ||
                                  "Customer"
                                }
                              </span>

                              <p>
                                {
                                  message.message
                                }
                              </p>

                              <small>
                                {formatTime(
                                  message.createdAt
                                )}
                              </small>

                            </div>

                          </div>
                        )
                      )
                    )}

                  </div>

                  {/* INPUT */}

                  <div className="admin-chat-input">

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
                      placeholder="Type your reply..."
                    />

                    <button
                      type="button"
                      onClick={sendMessage}
                      disabled={
                        !input.trim()
                      }
                    >
                      Send
                    </button>

                  </div>

                </>
              )}

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminChat;