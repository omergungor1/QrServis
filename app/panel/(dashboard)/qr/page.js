import { getTablesAdmin, getQrCodes } from "@/lib/actions/admin";
import { getCurrentUser } from "@/lib/actions/auth";
import { QrManagement } from "@/components/panel/qr-management";

export default async function QrPage() {
  const user = await getCurrentUser();
  const [tables, qrCodes] = await Promise.all([
    getTablesAdmin(user.businessId),
    getQrCodes(user.businessId),
  ]);

  return (
    <QrManagement
      tables={tables}
      businessId={user.businessId}
      existingQrCodes={qrCodes}
    />
  );
}
