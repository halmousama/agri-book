import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface ErrorBoundaryProps {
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
    console.error("ErrorBoundary caught an error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 font-cairo text-center focus:outline-none"
        >
          <div className="max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 shadow-sm">
            <div className="text-4xl mb-3">⚠️</div>
            <h1 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
              حدث خطأ غير متوقع في الصفحة
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              نعتذر عن الإزعاج. يمكنك إعادة تحميل الصفحة أو العودة إلى المكتبة.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors"
              >
                🔄 إعادة تحميل الصفحة
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false })}
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-bold transition-colors"
              >
                العودة إلى المكتبة
              </Link>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
