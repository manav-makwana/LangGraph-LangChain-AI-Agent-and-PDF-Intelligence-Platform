import { Link } from "react-router-dom";
import {
  LuBot,
  LuLayoutDashboard,
  LuFileText,
  LuMessageCircle,
  LuFileSearch,
} from "react-icons/lu";

import "./Footer.css";

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-main">
        <div className="footer-brand-section">
          <Link to="/" className="footer-brand">
            <span className="footer-brand-icon">
              <LuBot size={22} />
            </span>
            AI Workspace
          </Link>

          <p>
            Your workspace for intelligent document summaries, real-time AI
            chat, and PDF conversations.
          </p>
        </div>

        <div className="footer-links-section">
          <h3>Workspace</h3>

          <Link to="/">
            <LuLayoutDashboard size={16} />
            Dashboard
          </Link>

          <Link to="/pdf-summary">
            <LuFileText size={16} />
            PDF Summary
          </Link>

          <Link to="/socket-io-chatbot">
            <LuMessageCircle size={16} />
            Socket.IO Chatbot
          </Link>

          <Link to="/pdf-conversation">
            <LuFileSearch size={16} />
            PDF Conversation
          </Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} AI Workspace. All rights reserved.</p>

        <span>Built with React</span>
      </div>
    </footer>
  );
}
