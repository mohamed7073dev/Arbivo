import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/dal";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Choose a new password"
      description="Your new password replaces the old one immediately."
    >
      <Suspense fallback={<Skeleton className="h-40" />}>
        <ResetGate />
      </Suspense>
    </AuthCard>
  );
}

/** Only users who arrived through a valid reset link (and so have a session) can set a password. */
async function ResetGate() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="grid gap-4 text-sm">
        <p className="text-muted-foreground">
          This reset link is invalid or has expired. Request a new one to continue.
        </p>
        <Button asChild>
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </div>
    );
  }
  return <ResetPasswordForm />;
}
