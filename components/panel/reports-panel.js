"use client";

import { useState } from "react";
import { Tabs } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

export function ReportsPanel({ dailyData, weeklyData, monthlyData }) {
  const [period, setPeriod] = useState("daily");
  const data = period === "weekly" ? weeklyData : period === "monthly" ? monthlyData : dailyData;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Kasa Raporları</h1>

      <Tabs
        tabs={[
          { value: "daily", label: "Günlük" },
          { value: "weekly", label: "Haftalık" },
          { value: "monthly", label: "Aylık" },
        ]}
        activeTab={period}
        onChange={setPeriod}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Toplam Satış</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{formatPrice(data.totalSales)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Toplam Sipariş</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.totalOrders}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Ort. Sipariş Tutarı</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatPrice(data.averageOrderAmount)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>En Çok Satan Ürünler</CardTitle>
          </CardHeader>
          <CardContent>
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-gray-500">Veri yok</p>
            ) : (
              <div className="space-y-2">
                {data.topProducts.map((p, i) => (
                  <div key={p.name} className="flex items-center justify-between">
                    <span className="text-sm">
                      {i + 1}. {p.name}
                    </span>
                    <span className="font-medium">{p.count} adet</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yoğun Saatler</CardTitle>
          </CardHeader>
          <CardContent>
            {data.busyHours.length === 0 ? (
              <p className="text-sm text-gray-500">Veri yok</p>
            ) : (
              <div className="space-y-2">
                {data.busyHours.map((h) => (
                  <div key={h.hour} className="flex items-center gap-3">
                    <span className="w-12 text-sm">{h.hour}</span>
                    <div className="flex-1 rounded-full bg-gray-100">
                      <div
                        className="h-5 rounded-full bg-orange-500"
                        style={{ width: `${(h.count / data.busyHours[0].count) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{h.count}</span>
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
