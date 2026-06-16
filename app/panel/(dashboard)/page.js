import { getDashboardStats } from "@/lib/actions/orders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  const cards = [
    { title: "Bugünkü Sipariş", value: stats.todayOrderCount, color: "text-blue-600" },
    { title: "Bekleyen Sipariş", value: stats.pendingCount, color: "text-amber-600" },
    { title: "Hazırlanan Sipariş", value: stats.preparingCount, color: "text-orange-600" },
    { title: "Günlük Ciro", value: formatPrice(stats.dailyRevenue), color: "text-green-600" },
    { title: "Dolu Masa", value: stats.occupiedTables, color: "text-purple-600" },
    { title: "Yaklaşan Rezervasyon", value: stats.upcomingReservations.length, color: "text-pink-600" },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Saatlik Sipariş</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.hourlyOrders.length === 0 ? (
              <p className="text-sm text-gray-500">Henüz sipariş yok</p>
            ) : (
              <div className="space-y-2">
                {stats.hourlyOrders.map((h) => (
                  <div key={h.hour} className="flex items-center gap-3">
                    <span className="w-12 text-sm text-gray-500">{h.hour}</span>
                    <div className="flex-1 rounded-full bg-gray-100">
                      <div
                        className="h-6 rounded-full bg-orange-500 transition-all"
                        style={{
                          width: `${Math.max(10, (h.count / Math.max(...stats.hourlyOrders.map((x) => x.count), 1)) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="w-6 text-sm font-medium">{h.count}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yaklaşan Rezervasyonlar</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.upcomingReservations.length === 0 ? (
              <p className="text-sm text-gray-500">Yaklaşan rezervasyon yok</p>
            ) : (
              <div className="space-y-3">
                {stats.upcomingReservations.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{r.customer_name}</p>
                      <p className="text-sm text-gray-500">
                        {r.restaurant_tables?.name} · {r.guest_count} kişi
                      </p>
                    </div>
                    <span className="text-sm text-gray-500">
                      {format(new Date(r.reservation_time), "HH:mm", { locale: tr })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
