import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  handleReload = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0b0b14] flex items-center justify-center p-6">
          <div className="glass-card rounded-2xl max-w-md w-full p-8 text-center">
            <span className="text-4xl">😕</span>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white mt-4">
              Something went wrong
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 break-words">
              {this.state.error.message}
            </p>
            <button
              onClick={this.handleReload}
              className="mt-6 px-5 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 transition-all"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}