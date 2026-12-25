import { useState } from "react";
import api from "../../api/api";
import "./PdfSummary.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LuFileText, LuCopy, LuCheck } from "react-icons/lu";

export default function PdfSummary() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text =
      typeof summary === "string"
        ? summary
        : (summary?.summary ?? JSON.stringify(summary, null, 2));

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the summary.");
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      setError("Please select a PDF file.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError("");
    setSummary("");
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      setSummary("");

      const response = await api.post("/pdf/summarize", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log(response);

      setSummary(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Something went wrong while summarizing the PDF.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pdf-page-summary">
      <div className="pdf-container">
        <h1>PDF Summarizer</h1>

        <p className="subtitle">
          Upload a PDF and get an AI-generated summary.
        </p>

        <div className="upload-box">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
          />

          {file && (
            <p className="file-name">
              Selected: <strong>{file.name}</strong>
            </p>
          )}

          <button
            className="upload-btn"
            onClick={handleUpload}
            disabled={loading || !file}
          >
            {loading ? "Summarizing..." : "Upload & Summarize"}
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {summary && (
          <section className="summary-report">
            <div className="summary-report-header">
              <div className="summary-title-group">
                <div className="summary-file-icon">
                  <LuFileText size={23} />
                </div>

                <div>
                  <span className="summary-eyebrow">AI GENERATED REPORT</span>
                  <h2>Document Summary</h2>
                  {file && <p>{file.name}</p>}
                </div>
              </div>

              <button
                type="button"
                className="summary-copy-btn"
                onClick={handleCopy}
              >
                {copied ? <LuCheck size={17} /> : <LuCopy size={17} />}
                {copied ? "Copied" : "Copy summary"}
              </button>
            </div>

            <div className="summary-report-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {typeof summary === "string"
                  ? summary
                  : (summary?.summary ?? JSON.stringify(summary, null, 2))}
              </ReactMarkdown>
            </div>

            <div className="summary-report-footer">
              <LuCheck size={16} />
              <span>Summary generated successfully</span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
