import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readableMessage = 'Something unexpected happened while loading the exhibition gallery.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.toLowerCase().includes('permission')) {
          readableMessage =
            'You do not have permission to complete that gallery action. Please sign in with a verified Google account and try again.';
        } else {
          readableMessage = parsed.error;
        }
      }
    } catch {
      if (error.message) {
        readableMessage = error.message;
      }
    }

    return {
      hasError: true,
      message: readableMessage,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-7 sm:p-8 text-center">
            <div className="w-11 h-11 rounded-full bg-[var(--accent)]/12 text-[var(--accent)] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[var(--fg)] mb-2">
              Unable to complete gallery request
            </h1>
            <p className="text-sm text-[var(--muted)] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors duration-150 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Try again</span>
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center px-5 min-h-[44px] rounded-md border border-[var(--border-strong)] text-sm font-semibold text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
