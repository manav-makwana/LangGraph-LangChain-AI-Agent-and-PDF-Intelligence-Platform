import { useState, useRef, useEffect } from "react";
import { MdUploadFile, MdPictureAsPdf, MdClose, MdChat } from "react-icons/md";
import "./PDFConversation.css";
import api from "../../api/api";
import Chat from "../../components/chat-bot/Chat-bot";
import { v4 as uuidv4 } from "uuid";

export default function PDFConversation() {
  const [pdf, setPdf] = useState(null);
  const [conversationStarted, setConversationStarted] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conversation_id, setConversation_id] = useState(uuidv4());

  const inputRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const clearUrl = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Please upload a PDF file only.");
      e.target.value = "";
      return;
    }

    clearUrl();
    const url = URL.createObjectURL(selected);
    urlRef.current = url;

    setPdf({
      name: selected.name,
      url,
      file: selected,
      document_id: null,
    });

    setError("");
    setConversationStarted(false);
    setChatOpen(false);
  };

  const handleStartConversation = async () => {
    if (!pdf?.file || loading) return;

    const currentUrl = pdf.url;

    const formData = new FormData();
    formData.append("file", pdf.file);

    try {
      setLoading(true);
      setError("");

      const { data } = await api.post("/chatbot_RAG/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (urlRef.current !== currentUrl) return;

      setPdf((prev) =>
        prev
          ? {
              ...prev,
              document_id: data?.document_id ?? prev.document_id,
            }
          : prev,
      );

      console.log(data);
      console.log(pdf);

      setConversationStarted(true);
      setChatOpen(false);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Something went wrong while uploading the PDF.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePdf = (e) => {
    e?.preventDefault();
    clearUrl();

    setPdf(null);
    setError("");
    setConversationStarted(false);
    setChatOpen(false);

    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="pdf-page">
      <header className="pdf-header">
        <div className="pdf-brand">
          <MdPictureAsPdf />
          <span>PDF Assistant</span>
        </div>
        <span className="pdf-header-label">Document Workspace</span>
      </header>

      {!conversationStarted ? (
        <main className="pdf-main">
          <section className="pdf-upload-section">
            <div className="pdf-heading">
              <span className="pdf-eyebrow">YOUR WORKSPACE</span>
              <h1>Read. Explore. Understand.</h1>
              <p>
                Upload a PDF document and start a conversation with your
                document.
              </p>
            </div>

            <label className="pdf-upload-box">
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
              />

              <div className="pdf-upload-icon">
                <MdUploadFile />
              </div>

              <h3>Upload your PDF</h3>
              <p>Select a PDF document from your device.</p>
              <span className="pdf-upload-button">Browse files</span>
              <small>PDF files only</small>
            </label>

            {pdf && (
              <div className="pdf-file-card">
                <div className="pdf-file-icon">
                  <MdPictureAsPdf />
                </div>

                <div className="pdf-file-info">
                  <strong>{pdf.name}</strong>
                  <span>PDF document ready</span>
                </div>

                <button
                  className="pdf-remove-button"
                  onClick={handleRemovePdf}
                  aria-label="Remove PDF"
                >
                  <MdClose />
                </button>
              </div>
            )}

            {error && <p style={{ color: "#e34e5a", fontSize: 13 }}>{error}</p>}

            <button
              className="pdf-start-button"
              disabled={!pdf || loading}
              onClick={handleStartConversation}
            >
              <MdChat />
              {loading ? "Uploading..." : "Start Conversation"}
            </button>
          </section>
        </main>
      ) : (
        <main
          className={`pdf-conversation-layout ${chatOpen ? "chat-open" : ""}`}
        >
          <div className="pdf-document-pane">
            <div className="pdf-document-toolbar">
              <div className="pdf-toolbar-file">
                <MdPictureAsPdf />
                <span>{pdf.name}</span>
              </div>

              <button
                className="pdf-change-file"
                onClick={() => {
                  setConversationStarted(false);
                  setChatOpen(false);
                }}
              >
                Change PDF
              </button>
            </div>

            <section className="pdf-viewer-section">
              <iframe
                key={pdf.url}
                src={pdf.url}
                title="PDF Viewer"
                className="pdf-viewer"
              />
            </section>
          </div>

          {chatOpen && (
            <aside className="pdf-chatbot">
              <Chat
                document_id={pdf?.document_id}
                conversation_id={conversation_id}
                onClose={() => setChatOpen(false)}
              />
            </aside>
          )}
        </main>
      )}

      {conversationStarted && !chatOpen && (
        <button
          className="pdf-chat-fab"
          onClick={() => setChatOpen(true)}
          aria-label="Open chatbot"
        >
          <MdChat />
          <span>Chat with PDF</span>
        </button>
      )}
    </div>
  );
}
