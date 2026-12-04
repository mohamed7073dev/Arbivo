import { CheckCircle2, AlertCircle } from "lucide-react";
import type { FormState } from "@/lib/validation/common";
import { Alert } from "./alert";

/** Displays the top-level message of a Server Action result. */
export function FormMessage({ state }: { state: FormState }) {
  if (!state.message || state.status === "idle") return null;
  const success = state.status === "success";
  return (
    <Alert variant={success ? "success" : "error"} aria-live="polite">
      {success ? <CheckCircle2 aria-hidden /> : <AlertCircle aria-hidden />}
      <p>{state.message}</p>
    </Alert>
  );
}
