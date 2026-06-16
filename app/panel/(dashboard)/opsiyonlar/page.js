import { getOptionGroups } from "@/lib/actions/menu";
import { getCurrentUser } from "@/lib/actions/auth";
import { OptionManagement } from "@/components/panel/option-management";

export default async function OpsiyonlarPage() {
  const user = await getCurrentUser();
  const optionGroups = await getOptionGroups(user.businessId);
  return <OptionManagement optionGroups={optionGroups} businessId={user.businessId} />;
}
