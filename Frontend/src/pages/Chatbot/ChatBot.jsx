import { useEffect, useRef, useState } from "react";
import api from "../../api/api.js";
import { v4 as uuidv4 } from "uuid";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  MdDeleteOutline,
  MdAdd,
  MdMenu,
  MdClose,
  MdOutlineChatBubbleOutline,
} from "react-icons/md";
import "./Chatbot.css";

export default function Socket_io_Chatbot() {
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [oldConversations, setOldConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [conversationId, setConversationId] = useState(uuidv4);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch user details
  useEffect(() => {
    async function fetchUser() {
      try {
        setLoading(true);
        const res = await api.get("/user/me");
        setUser(res.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load user data.");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  // fetch old conversation
  async function fetchOldConversations() {
    try {
      setLoading(true);
      const res = await api.get("/chatbot/getOldConvList");
      setOldConversations(res.data);
    } catch (error) {
      setError(
        error.response?.data?.detail || "Failed to load old conversation.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchOldConversations();
  }, []);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  // Send message

  const sendMessage = async () => {
    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const assistantId = uuidv4();
    let receivedLength = 0;

    setMessages((prev) => [
      ...prev,
      { role: "human", content: userMessage },
      { id: assistantId, role: "ai", content: "" },
    ]);

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await api.post(
        "/chatbot/",
        {
          user_msg: userMessage,
          conversation_id: conversationId,
        },
        {
          responseType: "text",

          onDownloadProgress: (progressEvent) => {
            const fullText = progressEvent.event?.target?.responseText || "";

            const newChunk = fullText.slice(receivedLength);

            if (newChunk) {
              receivedLength = fullText.length;

              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? {
                        ...msg,
                        content: msg.content + newChunk,
                      }
                    : msg,
                ),
              );
            }
          },
        },
      );

      // Ensure final response is rendered correctly
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, content: res.data } : msg,
        ),
      );

      setTitle(decodeURIComponent(res.headers["x-conversation-title"] || ""));

      fetchOldConversations();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to generate response.");

      setMessages((prev) => prev.filter((msg) => msg.id !== assistantId));
    } finally {
      setLoading(false);
    }
  };

  
  // Start new conversation
  const handleNewConversation = () => {
    setConversationId(uuidv4());
    setMessages([]);
    setMessage("");
    setTitle("");
    setError("");
    setSidebarOpen(false);
    fetchOldConversations();
  };

  // Handle Enter key
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  // start old conversation
  const getOldConversation = async (conversation_id) => {
    try {
      const res = await api.post("/chatbot/getOldConv", {
        conversation_id: conversation_id,
      });

      setMessages(res.data);
      setConversationId(conversation_id);
      setSidebarOpen(false);
      setError("");
    } catch (error) {
      setError(error.response?.data?.detail || "Failed to load conversation.");
    }
  };

  const deleteconversation = async (conversation_id) => {
    if (!confirm("Are you sure")) {
      return;
    }
    try {
      const res = await api.post("/chatbot/deleteConv", {
        conversation_id: conversation_id,
      });
      alert(res.data.message);
      setMessages([]);
      fetchOldConversations();
    } catch (error) {
      setError(
        error.response?.data?.detail || "Failed to delete conversation.",
      );
    }
  };

  return (
    <div className={`chat-app ${sidebarOpen ? "sidebar-visible" : ""}`}>
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close conversation sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className="chat-sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-mark">✦</span>
            <span>SIMPLEBOT AI</span>
          </div>

          <button
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <MdClose size={21} />
          </button>
        </div>

        <button className="new-chat-button" onClick={handleNewConversation}>
          <MdAdd size={21} />
          <span>New chat</span>
        </button>

        <div className="history-heading">RECENT CONVERSATIONS</div>

        <div className="conversation-list">
          {oldConversations.length === 0 ? (
            <div className="history-empty">
              Your conversations will appear here.
            </div>
          ) : (
            oldConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`conversation-item ${
                  conversation.id === conversationId ? "active" : ""
                }`}
                onClick={() => getOldConversation(conversation.conversation_id)}
              >
                <MdOutlineChatBubbleOutline
                  className="conversation-icon"
                  size={18}
                />

                <span className="conversation-title">
                  {conversation.title || "Untitled conversation"}
                </span>

                <button
                  className="delete-chat-button"
                  aria-label={`Delete ${conversation.title || "conversation"}`}
                  onClick={() =>
                    deleteconversation(conversation.conversation_id)
                  }
                >
                  <MdDeleteOutline size={19} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>
            {user?.username || user?.name || user?.email || "AI assistant"}
          </span>
        </div>
      </aside>

      <section className="chat-main">
        <header className="chat-header">
          <div className="header-left">
            <button
              className="icon-button menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open conversation sidebar"
            >
              <MdMenu size={23} />
            </button>

            <div className="mobile-brand">
              <span className="brand-mark">✦</span> Nova AI
            </div>
          </div>

          <div className="header-conversation-title">
            <span>{loading ? "Thinking…" : title || "New conversation"}</span>

            <span className="connection-indicator">
              <span /> AI assistant
            </span>
          </div>

          <button className="header-new-chat" onClick={handleNewConversation}>
            <MdAdd size={19} />
            <span>New chat</span>
          </button>
        </header>

        <main
          className={`messages ${
            messages.length === 0 ? "messages-empty" : ""
          }`}
        >
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">✦</div>
              <p className="eyebrow">YOUR AI WORKSPACE</p>

              <h1>
                What can I help you
                <br className="desktop-break" /> with today?
              </h1>

              <p className="welcome-subtitle">
                Ask a question, explore an idea, or work through a problem.
              </p>

              <div className="suggestion-grid">
                {[
                  ["Explain a concept", "Break down a difficult topic simply"],
                  ["Help me code", "Debug code or plan an implementation"],
                  [
                    "Brainstorm ideas",
                    "Explore options and creative solutions",
                  ],
                ].map(([heading, description]) => (
                  <button
                    key={heading}
                    className="suggestion-card"
                    onClick={() => {
                      setMessage(
                        heading === "Explain a concept"
                          ? "Explain a concept to me: "
                          : heading === "Help me code"
                            ? "Help me with this code: "
                            : "Help me brainstorm ideas about ",
                      );
                      textareaRef.current?.focus();
                    }}
                  >
                    <strong>{heading}</strong>
                    <span>{description}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((msg, index) => (
                <div
                  key={`${index}-${msg.role}`}
                  className={`message-row ${
                    msg.role === "human" ? "human-row" : "ai-row"
                  }`}
                >
                  {msg.role === "ai" && <div className="ai-avatar">✦</div>}

                  <div className="message">
                    {msg.role === "ai" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          pre({ children, ...props }) {
                            return (
                              <pre className="code-block" {...props}>
                                {children}
                              </pre>
                            );
                          },

                          code({ className, children, ...props }) {
                            return (
                              <code
                                className={className || "inline-code"}
                                {...props}
                              >
                                {children}
                              </code>
                            );
                          },

                          a({ children, ...props }) {
                            return (
                              <a
                                {...props}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {children}
                              </a>
                            );
                          },
                        }}
                      >
                        {msg.content || ""}
                      </ReactMarkdown>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>
          )}

          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <MdClose size={18} />
              </button>
            </div>
          )}
        </main>

        <footer className="composer-area">
          <div className="input-box">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Nova AI…"
              rows={1}
              disabled={loading}
              aria-label="Message Nova AI"
            />

            <div className="composer-bottom">
              <span className="input-hint">
                Enter to send · Shift + Enter for a new line
              </span>

              <button
                className="send-button"
                onClick={sendMessage}
                disabled={!message.trim() || loading}
                aria-label="Send message"
                title="Send message"
              >
                ↑
              </button>
            </div>
          </div>

          <p className="disclaimer">
            AI can make mistakes. Verify important information.
          </p>
        </footer>
      </section>
    </div>
  );
}
