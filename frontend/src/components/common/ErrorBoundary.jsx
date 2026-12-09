import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="min-h-[240px] flex items-center justify-center p-6 bg-canvas">
          <div className="arch-card p-6 max-w-md w-full space-y-3">
            <div className="flex items-center gap-2 text-crimson font-medium">
              <AlertTriangle className="w-5 h-5" />
              <span>Section failed to render</span>
            </div>
            <p className="text-sm text-muted">
              {this.state.error?.message || 'An unexpected rendering error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="arch-btn-secondary text-xs"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
