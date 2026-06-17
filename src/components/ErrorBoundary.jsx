import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {hasError: false, error: null};
  }

  static getDerivedStateFromError(error) {
    return {hasError: true, error};
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={
          'flex h-screen w-full flex-col items-center justify-center ' +
          'bg-surface2 text-text1 p-6 text-center'
        }>
          <h1 className="text-3xl font-bold text-red-500 mb-4">Something went wrong.</h1>
          <p className="text-text2 mb-6">An unexpected error occurred in the application.</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded bg-primary px-6 py-2 font-semibold text-surface transition-colors hover:bg-primary/90"
          >
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
