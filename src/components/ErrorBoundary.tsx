"use client";
import { Component, ReactNode } from "react";
import LottieWrapper from "./LottieWrapper";
import animationData from "../../public/animations/failure.json";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** When this changes (e.g. the URL), the error is cleared and the page renders again */
  resetKey?: string | null;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Error caught by ErrorBoundary:", error);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-[70vh] w-full bg-cream flex items-center justify-center px-4 py-10">
        <div className="flex flex-col items-center text-center gap-2">
          <LottieWrapper animationData={animationData} loop={true} className="w-40 h-40 md:w-56 md:h-56" />
          <h2 className="text-3xl md:text-4xl text-[#A92449] font-semibold">Something went wrong</h2>
          <p className="text-brown">We&apos;re sorry for the inconvenience. Please try again.</p>
          <div className="flex gap-3 mt-4">
            {/* Full reloads: the crashed component state is discarded, so the user is never stuck here */}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-md bg-primary text-white font-medium"
            >
              Try Again
            </button>
            <a href="/" className="px-5 py-2 rounded-md border border-primary text-primary font-medium">
              Back To Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
