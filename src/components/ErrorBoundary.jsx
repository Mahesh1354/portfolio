import React, { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null,
      errorId: null
    };
    
    // Generate a unique error ID for tracking
    this.errorId = `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Generate error ID for tracking
    const errorId = this.errorId;
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error("ErrorBoundary caught an error:", error, errorInfo);
      console.log("Error ID:", errorId);
    }
    
    // Announce error to screen readers
    const announcement = document.getElementById('error-announcer');
    if (announcement) {
      announcement.textContent = `An error occurred in the ${this.props.sectionName || 'application'} section. Please try again or refresh the page.`;
    }
    
    // Log to error reporting service (if provided)
    if (this.props.onError) {
      this.props.onError(error, errorInfo, errorId);
    }
    
    // Optional: Send to analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'error', {
        event_category: 'error_boundary',
        event_label: error.message,
        error_id: errorId,
        section: this.props.sectionName || 'unknown'
      });
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, errorId: null });
    
    // Announce reset to screen readers
    const announcement = document.getElementById('error-announcer');
    if (announcement) {
      announcement.textContent = 'Attempting to recover from error...';
    }
    
    // Call custom reset handler if provided
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleRefresh = () => {
    // Announce refresh to screen readers
    const announcement = document.getElementById('error-announcer');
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
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Get section name for better error messages
      const sectionName = this.props.sectionName || 'this section';

      // Default error UI
      return (
        <>
          {/* Screen reader announcer for errors */}
          <div 
            id="error-announcer" 
            className="sr-only" 
            role="alert" 
            aria-live="assertive" 
            aria-atomic="true"
          />

          <div 
            className="min-h-[60vh] flex items-center justify-center p-6"
            role="alert"
            aria-live="assertive"
            aria-labelledby="error-title"
            aria-describedby="error-description"
          >
            <div className="text-center max-w-md">
              <div 
                className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4"
                aria-hidden="true"
              >
                <svg 
                  className="w-8 h-8 text-red-500" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              
              <h2 
                id="error-title"
                className="text-xl font-semibold text-foreground mb-2"
              >
                {this.props.title || `Something went wrong in ${sectionName}`}
              </h2>
              
              <p 
                id="error-description"
                className="text-foreground/70 mb-4"
              >
                {this.props.message || "We're having trouble loading this section. Please try again or refresh the page."}
              </p>

              {/* Error ID for support reference */}
              {process.env.NODE_ENV === 'production' && this.state.errorId && (
                <p className="text-xs text-foreground/40 mb-4">
                  Error ID: {this.state.errorId}
                </p>
              )}

              {/* Show error details in development */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mb-4 p-3 bg-red-500/10 rounded-lg text-left">
                  <p className="text-xs font-mono text-red-500 break-all">
                    {this.state.error.toString()}
                  </p>
                  {this.state.errorInfo && (
                    <details className="mt-2">
                      <summary className="text-xs text-foreground/60 cursor-pointer hover:text-foreground/80 focus:outline-none focus:ring-2 focus:ring-primary rounded">
                        Stack trace
                      </summary>
                      <pre className="mt-2 text-[10px] text-foreground/50 overflow-auto max-h-40 p-2 bg-black/10 rounded">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                  <p className="text-xs text-foreground/40 mt-2">
                    Error ID: {this.state.errorId}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={this.handleReset}
                  className="px-4 py-2 bg-primary text-white rounded-lg 
                    font-medium hover:bg-primary/90 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                    min-w-[120px]"
                  aria-label="Try to recover from error"
                >
                  Try Again
                </button>
                
                <button
                  onClick={this.handleRefresh}
                  className="px-4 py-2 bg-secondary/30 text-foreground rounded-lg 
                    font-medium hover:bg-secondary/50 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                    min-w-[120px]"
                  aria-label="Refresh the page"
                >
                  Refresh Page
                </button>
              </div>

              {/* Support contact option */}
              <p className="mt-4 text-xs text-foreground/40">
                If the problem persists, please{' '}
                <a 
                  href="mailto:ms2440218@gmail.com?subject=Error%20on%20portfolio"
                  className="text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary rounded"
                  aria-label="Contact support via email"
                >
                  contact support
                </a>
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
ErrorBoundary.displayName = 'ErrorBoundary';

export default ErrorBoundary;