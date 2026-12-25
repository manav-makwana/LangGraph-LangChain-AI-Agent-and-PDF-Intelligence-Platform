import { Link } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="not-found">
      <div className="not-found__content">
        <div className="not-found__illustration">
          <span className="not-found__code">404</span>
        </div>

        <p className="not-found__label">
          <span aria-hidden="true">●</span>
          PAGE NOT FOUND
        </p>

        <h1>Oops! You've lost your way.</h1>

        <p className="not-found__description">
          The page you're looking for doesn't exist, may have been moved, or the
          URL might be incorrect.
        </p>

        <div className="not-found__actions">
          <Link to="/" className="not-found__home">
            Back to Home
          </Link>

          <button
            className="not-found__back"
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>

        <p className="not-found__footer">Error code: 404 · Page not found</p>
      </div>
    </main>
  );
}
