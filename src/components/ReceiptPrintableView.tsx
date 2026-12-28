"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Wrench,
  Printer,
  MessageCircle,
  CheckCircle2,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";

export interface ReceiptPayload {
  orderId: string;
  receiptNumber: string;
  issuedAt: string;
  transactionMode?: "belanja" | "service";
  buyerType?: "umum" | "bengkel" | "normal";
  markupPercent?: number;
  markupAmount?: number;
  customerName: string;
  customerPhone: string;
  cashierName?: string;
  mechanicName?: string;
  vehicleInfo?: string;
  motorCondition?: string;
  catalogItems: Array<{
    name: string;
    sku?: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  manualItems: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  services: Array<{
    name: string;
    difficulty: string;
    fee: number;
  }>;
  difficultyLevel: string;
  installFeePercent: number;
  installFeeBaseMode?: string;
  installFeeBase: number;
  installFeeAmount: number;
  itemsSubtotal: number;
  servicesSubtotal: number;
  extraAdjustment: number;
  adjustmentNote?: string;
  grandTotal: number;
  paymentMethod: string;
  paidAmount: number;
  changeAmount: number;
}

const DIFFICULTY_LABEL: Record<string, string> = {
  ringan: "Ringan / Sederhana",
  sedang: "Sedang",
  sulit: "Sulit / Bongkar Mesin",
  custom: "Khusus / Custom",
};

export default function ReceiptPrintableView({
  receipt,
  showShareActions = true,
}: {
  receipt: ReceiptPayload;
  showShareActions?: boolean;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrisPayDataUrl, setQrisPayDataUrl] = useState<string>("");
  const [notaUrl, setNotaUrl] = useState<string>(`/nota/${receipt.orderId}`);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const fullUrl = `${window.location.origin}/nota/${receipt.orderId}`;
      setNotaUrl(fullUrl);
      QRCode.toDataURL(fullUrl, {
        width: 220,
        margin: 1,
        color: {
          dark: "#1C1917",
          light: "#FFFFFF",
        },
      })
        .then(setQrDataUrl)
        .catch(() => {});

      if (receipt.paymentMethod === "QRIS") {
        const qrisPayload = `QRIS://ID.BENGKEL.BINTANGULIMOTOR/NOTA/${receipt.receiptNumber}/AMT/${receipt.grandTotal}`;
        QRCode.toDataURL(qrisPayload, {
          width: 220,
          margin: 1,
          color: {
            dark: "#0F172A",
            light: "#FFFFFF",
          },
        })
          .then(setQrisPayDataUrl)
          .catch(() => {});
      }
    }
  }, [receipt.orderId, receipt.paymentMethod, receipt.receiptNumber, receipt.grandTotal]);

  const handlePrintPdf = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const cleanPhone = (receipt.customerPhone || "")
    .replace(/\D/g, "")
    .replace(/^0/, "62");
  const waMsg = `Halo *${receipt.customerName}*, berikut Nota Resmi dari *Bengkel Bintang Uli Motor*:\n\nNo. Nota: *${receipt.receiptNumber}*\nTotal Tagihan: *${formatRupiah(receipt.grandTotal)}* (${receipt.paymentMethod})\n\nBuka / Download PDF Nota Digital Anda di sini:\n${notaUrl}\n\nTerima kasih sudah mempercayakan motor Anda kepada kami!`;

  const allItems = [...(receipt.catalogItems || []), ...(receipt.manualItems || [])];

  return (
    <div className="space-y-4">
      {/* Action Bar (Disembunyikan saat cetak PDF) */}
      {showShareActions && (
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200">
          <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Nota <strong>{receipt.receiptNumber}</strong> siap dicetak ke PDF atau di-scan QR oleh pelanggan!
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF Nota</span>
            </button>
            {cleanPhone && (
              <a
                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMsg)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Kirim Link Nota ke WA</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Printable Official Receipt Sheet */}
      <div
        id="printable-nota"
        className="bg-white text-stone-900 border-2 border-stone-300 rounded-2xl p-6 md:p-8 shadow-md max-w-2xl mx-auto print:shadow-none print:border print:border-stone-400 print:rounded-none print:p-4"
      >
        {/* Header Identitas Khusus Bengkel Bintang Uli Motor */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-amber-600">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border-2 border-amber-600/40 flex items-center justify-center shrink-0">
              <Wrench className="w-6 h-6 text-amber-700" />
            </div>
            <div>
              <h2 className="font-display font-black text-xl md:text-2xl tracking-tight text-stone-900 uppercase">
                Bengkel Bintang Uli Motor
              </h2>
              <p className="text-xs text-stone-600 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>Jl. Sisingamangaraja, Balige, Kab. Toba, Sumatera Utara</span>
              </p>
              <p className="text-xs text-stone-600 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>WhatsApp Bengkel: 0812-3456-7890 • Servis & Onderdil Resmi</span>
              </p>
            </div>
          </div>

          <div className="sm:text-right bg-amber-50/70 px-3.5 py-2.5 rounded-xl border border-amber-200">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-800 block">
              {receipt.transactionMode === "belanja"
                ? `NOTA BELANJA (${receipt.buyerType === "bengkel" ? "SESAMA BENGKEL" : "UMUM"})`
                : "NOTA SERVIS & ONDERDIL"}
            </span>
            <span className="font-mono font-black text-sm text-stone-900 block">
              {receipt.receiptNumber}
            </span>
            <span className="text-[11px] text-stone-600 block">
              {new Date(receipt.issuedAt).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
        </div>

        {/* Info Pelanggan, Motor & Petugas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4 border-b border-stone-200 text-xs">
          <div className="space-y-1">
            <p className="text-stone-500 font-bold uppercase text-[10px]">Data Pelanggan & Motor</p>
            <p className="font-bold text-stone-900 text-sm">{receipt.customerName}</p>
            <p className="text-stone-600 font-mono">HP/WA: {receipt.customerPhone || "-"}</p>
            {receipt.vehicleInfo && (
              <p className="text-stone-800 font-semibold">Motor/Plat: {receipt.vehicleInfo}</p>
            )}
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="text-stone-500 font-bold uppercase text-[10px]">Petugas & Pembayaran</p>
            <p className="text-stone-700">
              Kasir: <strong className="text-stone-900">{receipt.cashierName || "Kasir Meja Depan"}</strong>
            </p>
            <p className="text-stone-700">
              Mekanik: <strong className="text-stone-900">{receipt.mechanicName || "Tim Bengkel"}</strong>
            </p>
            <p className="text-stone-700">
              Metode Bayar:{" "}
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                {receipt.paymentMethod} • LUNAS
              </span>
            </p>
          </div>
        </div>

        {/* Catatan Kondisi Motor oleh Kasir */}
        {receipt.motorCondition && (
          <div className="my-3 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
            <span className="font-bold text-stone-700 block mb-0.5">Catatan Kondisi Motor & Pekerjaan:</span>
            <p className="text-stone-800 leading-relaxed">{receipt.motorCondition}</p>
          </div>
        )}

        {/* Tabel Rincian Barang & Jasa */}
        <div className="py-3 space-y-4">
          {allItems.length > 0 && (
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-stone-600 mb-2">
                A. Rincian Barang / Onderdil
              </h3>
              <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[320px] text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-300 text-stone-600">
                    <th className="py-1.5 text-left font-bold">Nama Barang</th>
                    <th className="py-1.5 text-center font-bold">Qty</th>
                    <th className="py-1.5 text-right font-bold">Harga</th>
                    <th className="py-1.5 text-right font-bold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {allItems.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-semibold text-stone-900">{it.name}</td>
                      <td className="py-2 text-center text-stone-700">{it.quantity}</td>
                      <td className="py-2 text-right text-stone-700">{formatRupiah(it.unitPrice)}</td>
                      <td className="py-2 text-right font-bold text-stone-900">{formatRupiah(it.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {(receipt.services?.length > 0 || receipt.installFeeAmount > 0) && (
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-stone-600 mb-2">
                B. Rincian Jasa Servis & Biaya Pasang
              </h3>
              <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[320px] text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-300 text-stone-600">
                    <th className="py-1.5 text-left font-bold">Layanan / Keterangan</th>
                    <th className="py-1.5 text-center font-bold">Tingkat / Tarif</th>
                    <th className="py-1.5 text-right font-bold">Biaya</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {(receipt.services || []).map((svc, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-semibold text-stone-900">{svc.name}</td>
                      <td className="py-2 text-center text-stone-600">
                        {DIFFICULTY_LABEL[svc.difficulty] || svc.difficulty}
                      </td>
                      <td className="py-2 text-right font-bold text-stone-900">{formatRupiah(svc.fee)}</td>
                    </tr>
                  ))}
                  {receipt.installFeePercent > 0 && (
                    <tr>
                      <td className="py-2 font-semibold text-stone-900">
                        Tambahan Jasa Pasang ({DIFFICULTY_LABEL[receipt.difficultyLevel] || receipt.difficultyLevel})
                      </td>
                      <td className="py-2 text-center text-stone-600">
                        {receipt.installFeePercent}% × {formatRupiah(receipt.installFeeBase)}
                      </td>
                      <td className="py-2 text-right font-bold text-stone-900">
                        {formatRupiah(receipt.installFeeAmount)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>

        {/* Ringkasan Perhitungan Akhir + QR Code (+ QRIS Pembayaran bila pilih QRIS) */}
        <div className="pt-4 border-t-2 border-stone-300 grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
          {/* QR Code(s) */}
          <div className="sm:col-span-5 space-y-2.5">
            {receipt.paymentMethod === "QRIS" && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50/80 border-2 border-blue-200">
                {qrisPayDataUrl ? (
                  <img
                    src={qrisPayDataUrl}
                    alt={`QRIS Pembayaran ${receipt.receiptNumber}`}
                    className="w-20 h-20 rounded-lg border border-blue-200 bg-white p-1 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-lg border border-blue-200 bg-white flex items-center justify-center shrink-0">
                    <QrCode className="w-8 h-8 text-blue-500" />
                  </div>
                )}
                <div className="text-[11px] leading-snug">
                  <span className="font-black text-blue-900 block uppercase tracking-wide">
                    QRIS Pembayaran Resmi
                  </span>
                  <span className="text-blue-800 font-bold block">
                    {formatRupiah(receipt.grandTotal)}
                  </span>
                  <span className="text-blue-700 block">
                    Bengkel Bintang Uli Motor • Lunas via QRIS
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Nota ${receipt.receiptNumber}`}
                  className="w-20 h-20 rounded-lg border border-stone-200 bg-white p-1 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-lg border border-stone-200 bg-white flex items-center justify-center shrink-0">
                  <QrCode className="w-8 h-8 text-stone-400" />
                </div>
              )}
              <div className="text-[11px] leading-snug">
                <span className="font-extrabold text-stone-900 block mb-0.5">
                  Scan QR Nota Digital
                </span>
                <span className="text-stone-600 block">
                  Arahkan kamera HP untuk menyimpan/cetak nota resmi ini kapan saja.
                </span>
              </div>
            </div>
          </div>

          {/* Perhitungan Detail Total */}
          <div className="sm:col-span-7 space-y-1.5 text-xs">
            <div className="flex justify-between text-stone-700">
              <span>Subtotal Harga Dasar Barang</span>
              <span className="font-semibold">{formatRupiah(receipt.itemsSubtotal)}</span>
            </div>
            {(receipt.markupAmount || 0) > 0 && (
              <div className="flex justify-between text-stone-700">
                <span>
                  Tambahan Harga Barang (
                  {receipt.buyerType === "bengkel" ? "Sesama Bengkel" : "Umum"}{" "}
                  {receipt.markupPercent || 0}%)
                </span>
                <span className="font-semibold">+{formatRupiah(receipt.markupAmount || 0)}</span>
              </div>
            )}
            {receipt.servicesSubtotal > 0 && (
              <div className="flex justify-between text-stone-700">
                <span>Biaya Jasa Servis</span>
                <span className="font-semibold">{formatRupiah(receipt.servicesSubtotal)}</span>
              </div>
            )}
            {receipt.installFeePercent > 0 && (
              <div className="flex justify-between text-stone-700">
                <span>Jasa Pasang ({receipt.installFeePercent}%)</span>
                <span className="font-semibold">{formatRupiah(receipt.installFeeAmount)}</span>
              </div>
            )}
            {receipt.extraAdjustment !== 0 && (
              <div className="flex justify-between text-stone-700">
                <span>
                  {receipt.extraAdjustment < 0 ? "Diskon / Potongan" : "Penyesuaian Tambahan"}
                  {receipt.adjustmentNote ? ` (${receipt.adjustmentNote})` : ""}
                </span>
                <span className={`font-semibold ${receipt.extraAdjustment < 0 ? "text-emerald-700" : ""}`}>
                  {receipt.extraAdjustment > 0 ? "+" : ""}
                  {formatRupiah(receipt.extraAdjustment)}
                </span>
              </div>
            )}
            <div className="pt-2 mt-1 border-t border-stone-300 flex justify-between items-center text-base font-black text-stone-900">
              <span>TOTAL AKHIR</span>
              <span className="text-amber-700 font-display text-lg">
                {formatRupiah(receipt.grandTotal)}
              </span>
            </div>
            {receipt.paymentMethod === "Tunai" && (
              <div className="mt-2 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1 text-[11px] text-stone-700">
                <div className="flex justify-between">
                  <span>Tunai / Cash Diterima</span>
                  <span className="font-bold text-stone-900">{formatRupiah(receipt.paidAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kembalian Tunai</span>
                  <span className="font-black text-emerald-700">{formatRupiah(receipt.changeAmount)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-stone-500">
                  <span>Sisa Kekurangan</span>
                  <span className="font-bold text-emerald-700">
                    {formatRupiah(Math.max(0, receipt.grandTotal - receipt.paidAmount))} (LUNAS)
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Jaminan Nota */}
        <div className="mt-5 pt-3 border-t border-dashed border-stone-300 text-center text-[11px] text-stone-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 font-semibold text-stone-700">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
            Garansi Servis & Keaslian Sparepart Bengkel Bintang Uli Motor
          </span>
          <span>Terima kasih atas kunjungan Anda!</span>
        </div>
      </div>
    </div>
  );
}
