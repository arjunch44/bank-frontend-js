import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally do not log error details (could include sensitive data).
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ maxWidth: 720 }}>
          <div className="card stack">
            <div style={{ fontSize: 18, fontWeight: 800 }}>Something went wrong</div>
            <div className="muted">
              Please refresh the page. If the issue persists, contact support.
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

