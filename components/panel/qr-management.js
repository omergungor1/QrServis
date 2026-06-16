"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Download, Printer, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { saveQrCode } from "@/lib/actions/admin";
import { getTableLocationLabel } from "@/lib/utils";

async function buildQrImage(qr) {
  if (qr.qr_image) return qr.qr_image;
  if (!qr.qr_data) return null;
  return QRCode.toDataURL(qr.qr_data, { width: 300, margin: 2 });
}

export function QrManagement({ tables, businessId, existingQrCodes }) {
  const [qrMap, setQrMap] = useState({});
  const [selected, setSelected] = useState(null);
  const [generatingId, setGeneratingId] = useState(null);
  const [toastError, setToastError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function syncFromServer() {
      const updates = {};
      for (const qr of existingQrCodes) {
        if (!qr.table_id || cancelled) continue;
        try {
          const image = await buildQrImage(qr);
          if (image) updates[qr.table_id] = image;
        } catch {
          // QR üretimi başarısızsa mevcut state korunur
        }
      }
      if (!cancelled && Object.keys(updates).length > 0) {
        setQrMap((prev) => ({ ...prev, ...updates }));
      }
    }

    syncFromServer();
    return () => {
      cancelled = true;
    };
  }, [existingQrCodes]);

  async function generateQr(table) {
    setGeneratingId(table.id);
    setToastError("");

    try {
      const url = `${window.location.origin}/?table=${table.id}`;
      const dataUrl = await QRCode.toDataURL(url, { width: 300, margin: 2 });
      setQrMap((prev) => ({ ...prev, [table.id]: dataUrl }));

      const result = await saveQrCode(businessId, table.id, url, dataUrl);
      if (result?.error) {
        setToastError(result.error);
      }
    } catch (err) {
      setToastError(err.message || "QR oluşturulamadı");
    } finally {
      setGeneratingId(null);
    }
  }

  function downloadPng(tableId, tableName) {
    const dataUrl = qrMap[tableId];
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `qr-${tableName}.png`;
    link.href = dataUrl;
    link.click();
  }

  function printQr(tableId) {
    const dataUrl = qrMap[tableId];
    if (!dataUrl) return;
    const win = window.open("");
    win.document.write(`<img src="${dataUrl}" style="width:300px" onload="window.print();window.close()" />`);
  }

  return (
    <div>
      <Toast message={toastError} onClose={() => setToastError("")} />

      <h1 className="mb-6 text-2xl font-bold">QR Yönetimi</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((table) => (
          <div key={table.id} className="rounded-xl border bg-white p-4">
            <h3 className="font-semibold">{table.name}</h3>
            <p className="text-sm text-gray-500">{getTableLocationLabel(table.location)}</p>

            {qrMap[table.id] ? (
              <div className="mt-3">
                <img src={qrMap[table.id]} alt={`QR ${table.name}`} className="mx-auto w-40" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setSelected(table.id)}>
                    <Eye className="h-3 w-3" /> Görüntüle
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => downloadPng(table.id, table.name)}>
                    <Download className="h-3 w-3" /> PNG
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => printQr(table.id)}>
                    <Printer className="h-3 w-3" /> Yazdır
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                className="mt-3 w-full"
                size="sm"
                onClick={() => generateQr(table)}
                disabled={generatingId === table.id}
              >
                {generatingId === table.id ? "Oluşturuluyor..." : "QR Oluştur"}
              </Button>
            )}
          </div>
        ))}
      </div>

      {selected && qrMap[selected] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setSelected(null)}>
          <div className="rounded-xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <img src={qrMap[selected]} alt="QR" className="w-64" />
          </div>
        </div>
      )}
    </div>
  );
}
