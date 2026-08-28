import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Service Motor Online — Bengkel Bintang Uli Motor",
  description:
    "Booking jadwal service motor online di Bengkel Bintang Uli Motor. Layanan service ringan, service besar, ganti oli, tune up, dan injeksi. Mekanik profesional & bergaransi.",
  keywords: [
    "booking service motor",
    "service motor online",
    "tune up motor",
    "ganti oli motor",
    "service injeksi motor",
    "bengkel motor terpercaya",
    "Bintang Uli Motor",
  ],
};

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
