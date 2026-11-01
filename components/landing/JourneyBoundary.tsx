"use client";

import { Component, type ReactNode } from "react";

// If WebGL fails (lost context, driver bug, blocked), drop back to the plain hero.
export class JourneyBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Landing journey failed, showing the plain hero", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
