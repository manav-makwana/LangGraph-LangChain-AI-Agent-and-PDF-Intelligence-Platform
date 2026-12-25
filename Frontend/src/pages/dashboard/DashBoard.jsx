import "./DashBoard.css";
import { Link } from "react-router-dom";
import {
  LuLayoutDashboard,
  LuFileText,
  LuMessageCircle,
  LuFileSearch,
  LuFolderKanban,
  LuSparkles,
  LuArrowUpRight,
  LuArrowRight,
  LuBot,
  LuActivity,
  LuCircleCheck,
} from "react-icons/lu";

const modules = [
  {
    title: "PDF Summary",
    description:
      "Upload PDF documents and generate concise summaries using AI.",
    path: "/pdf-summary",
    icon: LuFileText,
    tag: "Document AI",
    color: "purple",
  },
  {
    title: "Socket.IO Chatbot",
    description:
      "Chat with AI in real time using a responsive messaging interface.",
    path: "/chatbot",
    icon: LuMessageCircle,
    tag: "Real-time AI",
    color: "blue",
  },
  {
    title: "PDF Conversation",
    description:
      "View a PDF and ask questions about its content through an AI chatbot.",
    path: "/pdf-conversation",
    icon: LuFileSearch,
    tag: "RAG Assistant",
    color: "green",
  },
];

export default function DashBoard() {
  return (
    <div className="project-dashboard">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="brand-icon">
            <LuBot size={23} />
          </span>
          <span>AI Workspace</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="nav-item active">
            <LuLayoutDashboard />
            <span>Dashboard</span>
          </Link>

          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <Link to={module.path} className="nav-item" key={module.path}>
                <Icon />
                <span>{module.title}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot" />
            <div>
              <strong>Workspace</strong>
              <small>AI tools collection</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-breadcrumb">WORKSPACE / OVERVIEW</p>
            <h1>Project Dashboard</h1>
            <p className="header-subtitle">
              Manage your AI tools and explore your workspace.
            </p>
          </div>

          <div className="header-badge">
            <span className="status-dot" />
            AI Workspace
          </div>
        </header>

        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-eyebrow">YOUR AI WORKSPACE</span>
            <h2>Everything you need, in one place.</h2>
            <p>
              Summarize documents, chat in real time.
            </p>

            <Link to="/pdf-conversation" className="welcome-button">
              Explore PDF Conversation
              <LuArrowRight size={17} />
            </Link>
          </div>

          <div className="welcome-visual" aria-hidden="true">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="visual-core">
              <LuSparkles size={35} />
            </div>

            <span className="visual-node node-one">
              <LuFileText size={17} />
            </span>
            <span className="visual-node node-two">
              <LuMessageCircle size={17} />
            </span>
            <span className="visual-node node-three">
              <LuFileSearch size={17} />
            </span>
          </div>
        </section>

        <section className="overview-section">
          <div className="section-heading">
            <div>
              <h2>Workspace Overview</h2>
              <p>A quick look at your available tools.</p>
            </div>
          </div>

          <div className="overview-grid">
            <article className="overview-card">
              <span className="overview-icon purple-bg">
                <LuFolderKanban size={23} />
              </span>
              <div>
                <p>Total Modules</p>
                <h3>03</h3>
                <small>Available tools</small>
              </div>
            </article>

            <article className="overview-card">
              <span className="overview-icon blue-bg">
                <LuSparkles size={23} />
              </span>
              <div>
                <p>AI Features</p>
                <h3>03</h3>
                <small>Explore your modules</small>
              </div>
            </article>

            <article className="overview-card">
              <span className="overview-icon green-bg">
                <LuCircleCheck  size={23} />
              </span>
              <div>
                <p>Quick Access</p>
                <h3>Ready</h3>
                <small>Open any module below</small>
              </div>
            </article>
          </div>
        </section>

        <section className="modules-section">
          <div className="section-heading">
            <div>
              <h2>Your Applications</h2>
              <p>Select a module to get started.</p>
            </div>
            <span className="module-count">03 MODULES</span>
          </div>

          <div className="modules-grid">
            {modules.map((module, index) => {
              const Icon = module.icon;

              return (
                <article className="module-card" key={module.path}>
                  <div className="module-card-top">
                    <span className={`module-icon ${module.color}`}>
                      <Icon size={25} />
                    </span>
                    <span className="module-number">0{index + 1}</span>
                  </div>

                  <span className={`module-tag ${module.color}`}>
                    {module.tag}
                  </span>

                  <h3>{module.title}</h3>
                  <p className="module-description">{module.description}</p>

                  <Link to={module.path} className="module-link">
                    Open application
                    <LuArrowUpRight size={17} />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>AI Workspace</span>
          <span>
            <LuActivity size={14} /> Project Dashboard · Built with React
          </span>
        </footer>
      </main>
    </div>
  );
}
