import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { PanelSidebar } from "@/components/panel/sidebar";

export default async function PanelLayout({ children }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/panel/login");
  }

  if (user.role === "kitchen") {
    redirect("/mutfak");
  }
  if (user.role === "waiter") {
    redirect("/garson");
  }

  return (
    <div className="flex min-h-screen">
      <PanelSidebar
        businessName={user.businessName}
        businessLogoUrl={user.businessLogoUrl}
        role={user.role}
      />
      <main className="flex-1 overflow-auto p-4 pt-16 lg:p-6 lg:pt-6">{children}</main>
    </div>
  );
}
