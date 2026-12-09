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
        <div className="min-h-screen bg-[#101010] text-[#F5F3ED] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-[#191919] border border-[#282828] p-8 space-y-5">
            <p className="text-xs tracking-widest text-[#F5C400] uppercase">Gear 5 System Notice</p>
            <h1 className="text-2xl font-bold tracking-tight">Something interrupted this view.</h1>
            <p className="text-sm text-[#A4A4A4] leading-relaxed">{friendlyMessage}</p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#F5C400] text-[#101010] text-sm font-semibold hover:bg-[#FFCF1A] transition-colors"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 border border-[#282828] text-sm text-[#F5F3ED] hover:border-[#F5C400] transition-colors"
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
