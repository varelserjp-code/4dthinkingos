import React from "react";
import { AppErrorBoundary } from "./components/ErrorBoundary";
import { ThoughtWorkbenchCleanApp } from "./App";

export default function ThoughtWorkbenchClean() {
  return (
    <AppErrorBoundary>
      <ThoughtWorkbenchCleanApp />
    </AppErrorBoundary>
  );
}
