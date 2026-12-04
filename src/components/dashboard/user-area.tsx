import { getProfile } from "@/lib/data/account";
import { getMyEntitlements } from "@/lib/entitlements/service";
import { UserMenu } from "./user-menu";

/** Reads the session — must be rendered inside <Suspense>. */
export async function UserArea() {
  const [{ displayName, email }, entitlements] = await Promise.all([
    getProfile(),
    getMyEntitlements(),
  ]);
  return <UserMenu displayName={displayName} email={email} planName={entitlements.plan.name} />;
}
