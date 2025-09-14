
import { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-md px-4">
        <h1 className="text-6xl font-bold text-emerald-600 mb-4">404</h1>
        <p className="text-xl text-slate-700 mb-6">Page not found</p>
        <p className="text-slate-500 mb-8">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            Return to Code Analyzer
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
