import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  fallback?: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("CareLink 3D viewer fallback triggered:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="explorer-placeholder" role="status">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> 3D VIEWER UNAVAILABLE</p>
              <h2>Interactive 3D view<br /><em>could not load here.</em></h2>
              <p>Your browser or device may have WebGL disabled. The CareLink walkthrough and demo remain available below.</p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
