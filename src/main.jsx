import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { LoadingProvider } from "./context/LoadingContext.jsx";
import { ThemeProvider } from "./context/ThemeProvider.jsx";

// Error boundary for root level with accessibility improvements
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Root Error:', error, errorInfo);
    }
    
    // Optional: Send to analytics in production
    if (process.env.NODE_ENV === 'production' && window.gtag) {
      window.gtag('event', 'error', {
        event_category: 'root_error',
        event_label: error?.message || 'Unknown error',
        fatal: true
      });
    }
  }

  handleRefresh = () => {
    // Announce refresh for screen readers
    const announcement = document.getElementById('root-error-announcer');
    if (announcement) {
      announcement.textContent = 'Refreshing page...';
    }
    
    // Small delay to allow announcement to be read
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  render() {
    if (this.state.hasError) {
      return (
        <>
          {/* Screen reader announcer for error */}
          <div 
            id="root-error-announcer" 
            className="sr-only" 
            role="alert" 
            aria-live="assertive" 
            aria-atomic="true"
          />

          <div 
            className="min-h-screen flex items-center justify-center bg-background p-4"
            role="alert"
            aria-labelledby="error-title"
            aria-describedby="error-description"
          >
            <div className="text-center max-w-md">
              {/* Error icon */}
              <div 
                className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6"
                aria-hidden="true"
              >
                <svg 
                  className="w-10 h-10 text-red-500" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                  />
                </svg>
              </div>

              {/* Error title */}
              <h1 
                id="error-title" 
                className="text-3xl md:text-4xl font-bold text-primary mb-4"
              >
                Oops! Something went wrong
              </h1>

              {/* Error description */}
              <p 
                id="error-description" 
                className="text-foreground/70 mb-6"
              >
                We encountered an unexpected error while loading the application. 
                Please try refreshing the page.
              </p>

              {/* Error details in development */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mb-6 p-4 bg-red-500/10 rounded-lg text-left">
                  <p className="text-sm font-mono text-red-500 break-all mb-2">
                    {this.state.error.toString()}
                  </p>
                  {this.state.errorInfo && (
                    <details className="text-xs">
                      <summary className="text-foreground/60 cursor-pointer hover:text-foreground/80 focus:outline-none focus:ring-2 focus:ring-primary rounded">
                        Stack trace
                      </summary>
                      <pre className="mt-2 p-2 bg-black/10 rounded overflow-auto max-h-40 text-[10px] text-foreground/50">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={this.handleRefresh}
                  className="px-6 py-3 bg-primary text-white rounded-lg 
                    font-medium hover:bg-primary/90 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                    min-w-[140px]"
                  aria-label="Refresh the page"
                >
                  Refresh Page
                </button>

                {/* Support contact */}
                <a
                  href="mailto:ms2440218@gmail.com?subject=Error%20on%20portfolio&body=Please%20describe%20what%20happened..."
                  className="px-6 py-3 bg-secondary/30 text-foreground rounded-lg 
                    font-medium hover:bg-secondary/50 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                    min-w-[140px] text-center"
                  aria-label="Contact support via email"
                >
                  Contact Support
                </a>
              </div>

              {/* Error reference */}
              <p className="mt-6 text-xs text-foreground/40">
                If the problem persists, please contact support with the details above.
              </p>
            </div>
          </div>
        </>
      );
    }

    return this.props.children;
  }
}

// Add display name for debugging
ErrorBoundary.displayName = 'RootErrorBoundary';

// Create root with error handling
const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error('Failed to find root element. Make sure there is a <div id="root"></div> in your HTML.');
  
  // Fallback UI if root element is missing
  document.body.innerHTML = `
    <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; background:#f8fafc; padding:20px;">
      <div style="text-align:center; max-width:400px;">
        <h1 style="color:#3b82f6; font-size:24px; margin-bottom:16px;">Application Error</h1>
        <p style="color:#64748b; margin-bottom:24px;">Failed to initialize application. Please check the console for details.</p>
      </div>
    </div>
  `;
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ErrorBoundary>
        <ThemeProvider>
          <LoadingProvider>
            <App />
          </LoadingProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </React.StrictMode>
  );
}