import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { LoginForm } from "@/components/auth/auth-forms";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Log in" };

const ERRORS: Record<string, string> = {
  link_invalid: "That link is invalid or has expired. Please try again.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard
      title="Welcome back"
      description="Log in to your Arbivo account."
      footer={
        <>
          New to Arbivo?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Create a free account
          </Link>
        </>
      }
    >
      <Suspense fallback={<FormSkeleton />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const error = typeof params.error === "string" ? ERRORS[params.error] : undefined;
  return (
    <div className="grid gap-4">
      {error && (
        <Alert variant="error">
          <AlertCircle aria-hidden />
          <p>{error}</p>
        </Alert>
      )}
      <LoginForm next={next} />
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="grid gap-4" aria-busy>
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-10" />
    </div>
  );
}
