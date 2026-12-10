import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  override render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; path?: string };
        if (parsed.error) {
          friendlyMessage = `Database access issue${parsed.path ? ` (${parsed.path})` : ''}: ${parsed.error}`;
        }
      } catch {
        // Not JSON
      }

      return (
        <div className="min-h-screen bg-canvas text-ink flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-surface border border-hairline p-8 space-y-5">
            <p className="text-xs tracking-widest text-accent-text uppercase">Gear 5 System Notice</p>
            <h1 className="text-2xl font-bold tracking-tight">Something interrupted this view.</h1>
            <p className="text-sm text-muted leading-relaxed">{friendlyMessage}</p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-gold text-obsidian text-sm font-semibold hover:bg-gold-hover transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="#/"
                className="px-5 py-2.5 border border-hairline text-sm text-ink hover:border-accent-border transition-colors"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
