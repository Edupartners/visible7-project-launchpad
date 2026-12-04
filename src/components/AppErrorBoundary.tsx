import { Component, type ReactNode } from "react";

/** Když se stránka při vykreslení pokazí, ukáže místo bílé obrazovky tlačítko pro obnovení. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[V7] Chyba při vykreslení", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-bold">Stránka se nenačetla správně</h1>
          <p className="text-muted-foreground">
            Omlouváme se. Obnovte ji prosím, vaše práce zůstává uložená. Když se to bude opakovat, napište nám.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-primary px-6 py-2.5 font-semibold text-primary-foreground"
          >
            Obnovit stránku
          </button>
        </div>
      </div>
    );
  }
}
