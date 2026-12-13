import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'একটি অপ্রত্যাশিত সমস্যা হয়েছে।',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'তথ্য লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = parsed.error;
        }
      } catch {
        if (this.state.message) {
          friendly = this.state.message;
        }
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12 text-ink">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center shadow-md">
            <AlertTriangle className="mx-auto h-11 w-11 text-brand-alert" />
            <h1 className="mt-4 text-xl font-bold text-ink">কিছু একটা সমস্যা হয়েছে</h1>
            <p className="mt-2 break-words text-sm text-muted-foreground">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-surface-dark px-6 py-2.5 text-sm font-bold text-surface-dark-foreground hover:opacity-90"
            >
              <RotateCcw className="h-4 w-4" />
              আবার চেষ্টা করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
