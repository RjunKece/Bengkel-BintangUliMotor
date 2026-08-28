import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Katalog Sparepart Motor Original — Bengkel Bintang Uli Motor",
  description:
    "Beli sparepart motor original berkualitas di Bengkel Bintang Uli Motor. Tersedia rem, ban, oli, busi, filter, bearing, rantai, dan lainnya dengan harga bersahabat.",
  keywords: [
    "sparepart motor",
    "sparepart motor original",
    "oli motor",
    "kampas rem motor",
    "ban motor",
    "busi motor",
    "Bintang Uli Motor",
  ],
};

export default function SparepartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
