import { getSettings } from "@/lib/actions/admin";
import { getCurrentUser } from "@/lib/actions/auth";
import { SettingsPanel } from "@/components/panel/settings-panel";

export default async function AyarlarPage() {
  const user = await getCurrentUser();
  const business = await getSettings(user.businessId);
  return <SettingsPanel business={business} businessId={user.businessId} />;
}
