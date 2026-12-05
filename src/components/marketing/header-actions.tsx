import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/dal";
import { Button } from "@/components/ui/button";

type Layout = "desktop" | "mobile";

/**
 * Header buttons for signed-out visitors. Also the <Suspense> fallback, so the
 * prerendered page (and anyone whose session can't be read) gets working links.
 * Signed-in users who click "Login" are sent to the dashboard by src/proxy.ts.
 */
export function SignedOutActions({ layout }: { layout: Layout }) {
  if (layout === "mobile") {
    return (
      <>
        <Button asChild variant="secondary">
          <Link href="/login">Login</Link>
        </Button>
        <Button asChild>
          <Link href="/register">Start for free</Link>
        </Button>
      </>
    );
  }
  return (
    <>
      <Button asChild variant="ghost">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild className="rounded-full px-5">
        <Link href="/register">Start for free</Link>
      </Button>
    </>
  );
}

/** Reads the session — must be rendered inside <Suspense>. */
export async function HeaderAuthActions({ layout }: { layout: Layout }) {
  const user = await getCurrentUser();
  if (!user) return <SignedOutActions layout={layout} />;
  return (
    <Button asChild className={layout === "desktop" ? "rounded-full px-5" : undefined}>
      <Link href="/dashboard">
        Go to dashboard <ArrowRight aria-hidden />
      </Link>
    </Button>
  );
}
