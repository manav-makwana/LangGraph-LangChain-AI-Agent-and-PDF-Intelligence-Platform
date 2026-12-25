import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";

import { Header, Footer } from "./components/index";
import ProtectedRoute from "./ProtectedRoute";

// Pages
import {
  PDFSummary,
  Login,
  NotFound,
  PDFConversation,
  Signup,
  Chatbot,
  DashBoard,
} from "./pages/index";

import "./App.css";

function MainLayout() {
  return (
    <div className="app-layout">
      <Header />

      <main className="app-content">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

const router = createBrowserRouter([
  // Public routes
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <DashBoard />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/pdf-summary",
        element: <PDFSummary />,
      },
      {
        path: "/chatbot",
        element: <Chatbot />,
      },
      {
        path: "/pdf-conversation",
        element: <PDFConversation />,
      },
    ],
  },

  {
    path: "*",
    element: <NotFound />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
