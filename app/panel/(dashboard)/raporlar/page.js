import { getCashReports } from "@/lib/actions/admin";
import { getCurrentUser } from "@/lib/actions/auth";
import { ReportsPanel } from "@/components/panel/reports-panel";

export default async function RaporlarPage() {
  const user = await getCurrentUser();
  const [dailyData, weeklyData, monthlyData] = await Promise.all([
    getCashReports(user.businessId, "daily"),
    getCashReports(user.businessId, "weekly"),
    getCashReports(user.businessId, "monthly"),
  ]);

  return (
    <ReportsPanel
      dailyData={dailyData}
      weeklyData={weeklyData}
      monthlyData={monthlyData}
    />
  );
}
