import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

import api from "../../api/api";
import "./Chat-bot.css";

export default function Chat({ document_id, onClose, conversation_id }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      {
        role: "human",
        content: userMessage,
      },
      {
        role: "ai",
        content: "",
      },
    ]);

    setMessage("");
    setLoading(true);

    let assistantResponse = "";

    try {
      await api.post(
        "/chatbot_RAG/chats",
        {
          question: userMessage,
          document_id: document_id,
          conversation_id: conversation_id,
        },
        {
          responseType: "text",

          onDownloadProgress: (progressEvent) => {
            const newData = progressEvent.event?.target?.responseText;

            if (!newData) return;

            assistantResponse = newData;

            setMessages((prev) => {
              const updated = [...prev];

              updated[updated.length - 1] = {
                role: "ai",
                content: assistantResponse,
              };

              return updated;
            });
          },
        },
      );
    } catch (error) {
      console.error(error);

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "assistant",
          content: "Sorry, something went wrong.",
        };

        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h2>AI Chat</h2>
        {onClose && (
          <button
            className="chat-close"
            onClick={onClose}
            aria-label="Close chat"
          >
            ✕
          </button>
        )}
      </header>

      <main className="messages">
        {messages.length === 0 && (
          <div className="welcome">
            <div className="ai-logo">✦</div>

            <h1>How can I help you?</h1>

            <p>Ask me anything</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message-row ${
              msg.role === "human" ? "human-row" : "ai-row"
            }`}
          >
            <div className="message">
              {msg.role === "ai" ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={{
                    table({ children }) {
                      return (
                        <div className="table-wrapper">
                          <table>{children}</table>
                        </div>
                      );
                    },

                    code({ className, children, ...props }) {
                      const isBlock =
                        /language-/.test(className || "") ||
                        String(children).includes("\n");
                      return isBlock ? (
                        <pre className="code-block">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      ) : (
                        <code className="inline-code" {...props}>
                          {children}
                        </code>
                      );
                    },

                    a({ children, ...props }) {
                      return (
                        <a {...props} target="_blank" rel="noopener noreferrer">
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message-row ai-row">
            <div className="message typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </main>

      <div className="input-wrapper">
        <div className="input-box">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AI..."
            rows={1}
            disabled={loading}
          />

          <button onClick={sendMessage} disabled={!message.trim() || loading}>
            ↑
          </button>
        </div>

        <p>AI can make mistakes. Check important information.</p>
      </div>
    </div>
  );
}
