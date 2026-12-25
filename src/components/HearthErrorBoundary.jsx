import React from "react";

export default class HearthErrorBoundary extends React.Component {
  state = { error: null, restartKey: 0 };
  static getDerivedStateFromError(error) { return { error }; }
  restart = () => this.setState((state) => ({ error: null, restartKey: state.restartKey + 1 }));
  render() {
    if (this.state.error) {
      return <div className="min-h-screen flex items-center justify-center p-6 text-center" style={{ background: "#182343", color: "#fff7e8", fontFamily: "Georgia, serif" }}>
        <div className="rounded-3xl p-7 shadow-2xl" style={{ background: "#fff7e8", color: "#5a1b1b", border: "4px solid #e6b654" }}>
          <div className="text-4xl mb-2">☕</div><h1 className="text-2xl font-bold mb-2">The hearth needs a moment</h1>
          <button onClick={this.restart} className="rounded-full px-6 py-3 font-bold text-white" style={{ background: "#b3152f" }}>Restart Hearth</button>
        </div>
      </div>;
    }
    return <React.Fragment key={this.state.restartKey}>{this.props.children}</React.Fragment>;
  }
}
