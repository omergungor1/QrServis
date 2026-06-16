import { getReservations, getTablesAdmin, getDineInOrdersForCalendar } from "@/lib/actions/admin";
import { getCurrentUser } from "@/lib/actions/auth";
import { ReservationCalendar } from "@/components/panel/reservation-calendar";

export default async function RezervasyonlarPage() {
  const user = await getCurrentUser();
  const [reservations, tables, dineInOrders] = await Promise.all([
    getReservations(user.businessId),
    getTablesAdmin(user.businessId),
    getDineInOrdersForCalendar(user.businessId),
  ]);

  return (
    <ReservationCalendar
      reservations={reservations}
      dineInOrders={dineInOrders}
      tables={tables}
      businessId={user.businessId}
    />
  );
}
