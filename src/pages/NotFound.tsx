import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center max-w-md">
        <img src="/brand/lemhi-roundel.png" alt="Lemhi" className="w-12 h-12 mx-auto" />
        <p className="eyebrow mt-8">Error 404</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium mt-3 leading-tight">This page does not exist.</h1>
        <p className="text-muted-foreground mt-3">Make sure that the address is correct, or go back to the framework.</p>
        <a href="/" className="btn-primary mt-8 min-h-[2.75rem] px-6">
          Go to the framework
        </a>
      </div>
    </div>
  );
};

export default NotFound;
