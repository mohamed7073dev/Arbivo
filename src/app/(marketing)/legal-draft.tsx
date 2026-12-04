import { AlertTriangle } from "lucide-react";

/** Banner shown on placeholder legal pages until reviewed by a qualified professional. */
export function LegalDraftNotice() {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <p>
        <strong>Draft placeholder — not legally binding.</strong> This document has not been
        reviewed by a lawyer and must be replaced with reviewed terms before Arbivo&apos;s public
        launch.
      </p>
    </div>
  );
}
