import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-8 text-center">
            <h1 className="text-2xl font-semibold tracking-tight mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[var(--text-muted)] mb-6 leading-relaxed">
              We encountered a display error while loading this view. Reloading the page usually resolves it.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="inline-flex items-center justify-center rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
