import type { Metadata } from "next";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { PageHeader, PanelSkeleton } from "@/components/dashboard/page-parts";
import { PasswordForm, PreferencesForm, ProfileForm } from "@/components/settings/settings-forms";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { signOut } from "@/lib/auth/actions";
import { getPreferences, getProfile } from "@/lib/data/account";
import { centsToDecimalString } from "@/lib/money";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Account settings"
        description="Manage your profile, security and preferences."
      />
      <div className="grid gap-6">
        <Suspense fallback={<PanelSkeleton />}>
          <ProfileSection />
        </Suspense>
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Use a password you don&apos;t use anywhere else.</CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordForm />
          </CardContent>
        </Card>
        <Suspense fallback={<PanelSkeleton className="h-96" />}>
          <PreferencesSection />
        </Suspense>
        <Card>
          <CardHeader>
            <CardTitle>Session</CardTitle>
            <CardDescription>Sign out of Arbivo on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={signOut}>
              <Button type="submit" variant="destructive">
                <LogOut /> Log out
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

async function ProfileSection() {
  const { displayName, email, profile } = await getProfile();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>How you appear in Arbivo.</CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm displayName={profile?.display_name ?? displayName} email={email} />
      </CardContent>
    </Card>
  );
}

async function PreferencesSection() {
  const p = await getPreferences();
  const notifications = (p.notification_preferences ?? {}) as Record<string, unknown>;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
        <CardDescription>
          Defaults for the Product Analyzer and your display settings.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <PreferencesForm
          defaults={{
            defaultSellingFeePercent: String(p.default_selling_fee_percent),
            defaultShippingCost: p.default_shipping_cost_cents
              ? centsToDecimalString(p.default_shipping_cost_cents)
              : "",
            defaultDesiredProfit: p.default_desired_profit_cents
              ? centsToDecimalString(p.default_desired_profit_cents)
              : "",
            currency: p.currency,
            theme: p.theme,
            notifyProductUpdates: notifications.product_updates === true,
            notifyDealAlerts: notifications.deal_alerts === true,
          }}
        />
      </CardContent>
    </Card>
  );
}
