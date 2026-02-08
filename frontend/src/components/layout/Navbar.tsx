import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const isAdmin = user?.groups?.includes("admin");
  const isFeedbackViewer =
    isAdmin || user?.groups?.includes("feedback-viewer");

  return (
    <nav className="fixed top-0 left-0 right-0 flex justify-between items-center px-8 py-4 bg-[rgba(250,250,250,0.9)] backdrop-blur-sm border-b border-neutral-200 z-50">
      <Link to="/" className="font-bold text-xl text-neutral-900 no-underline">
        SD
      </Link>
      <div className="flex items-center gap-6">
        <a
          href={location.pathname === "/" ? "#about" : "/#about"}
          className="text-neutral-500 no-underline text-sm hover:text-blue-600 transition-colors"
        >
          About
        </a>
        <a
          href={location.pathname === "/" ? "#contact" : "/#contact"}
          className="text-neutral-500 no-underline text-sm hover:text-blue-600 transition-colors"
        >
          Contact
        </a>
        <Link
          to="/feedback"
          className="text-neutral-500 no-underline text-sm hover:text-blue-600 transition-colors"
        >
          Feedback
        </Link>
        {isAuthenticated && (
          <Link
            to="/welcome"
            className="text-neutral-500 no-underline text-sm hover:text-blue-600 transition-colors"
          >
            Welcome
          </Link>
        )}
        {isFeedbackViewer && (
          <Link
            to="/feedback/list"
            className="text-neutral-500 no-underline text-sm hover:text-blue-600 transition-colors"
          >
            Feedback List
          </Link>
        )}
        {isAuthenticated ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-neutral-500">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <Link to="/login">
            <Button variant="outline" size="sm">
              Login
            </Button>
          </Link>
        )}
      </div>
    </nav>
  );
}
