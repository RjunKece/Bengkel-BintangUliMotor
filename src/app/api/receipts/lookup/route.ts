import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get("code") || "").trim();
    const phoneLast4 = (searchParams.get("phoneLast4") || "").replace(/\D/g, "").slice(-4);

    if (code.length < 4 || phoneLast4.length !== 4) {
      return NextResponse.json(
        { error: "Masukkan Kode Nota (minimal 4 karakter) dan 4 digit terakhir No. WA" },
        { status: 400 }
      );
    }

    const candidates = await prisma.order.findMany({
      where: {
        OR: [
          { receiptNumber: { equals: code.toUpperCase() } },
          { receiptNumber: { contains: code.toUpperCase() } },
          { id: { endsWith: code } },
        ],
      },
      include: {
        customer: { select: { name: true, phone: true } },
        items: {
          include: {
            product: { select: { name: true, sku: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    const matched = candidates.find((o) => {
      const phoneDigits = String(o.customerPhone || o.customer?.phone || "").replace(/\D/g, "");
      return phoneDigits.length >= 4 && phoneDigits.slice(-4) === phoneLast4;
    });

    if (!matched) {
      return NextResponse.json(
        { error: "Nota tidak ditemukan atau 4 digit terakhir No. WA tidak cocok." },
        { status: 404 }
      );
    }

    let parsedDetails: {
      services?: Array<{ name: string; difficulty?: string; fee: number }>;
      installFeeAmount?: number;
      transactionMode?: string;
    } | null = null;
    if (matched.receiptDetails) {
      try {
        parsedDetails = JSON.parse(matched.receiptDetails);
      } catch {
        parsedDetails = null;
      }
    }

    const rawName = matched.customerName || matched.customer?.name || "Pelanggan";
    const maskedName =
      rawName.length <= 2
        ? rawName
        : `${rawName.slice(0, 2)}${"*".repeat(Math.min(5, rawName.length - 2))}`;

    return NextResponse.json({
      receipt: {
        code: matched.receiptNumber || matched.id.slice(-8).toUpperCase(),
        status: matched.status,
        customerInitial: maskedName,
        vehicleInfo: matched.vehicleInfo,
        mechanicName: matched.mechanicName,
        paymentMethod: matched.paymentMethod,
        total: matched.total,
        createdAt: matched.createdAt,
        items: matched.items
          .filter((it) => it.product?.sku !== "JASA-SERVIS-POS")
          .map((it) => ({
            name: it.product?.name || "Produk Bengkel",
            quantity: it.quantity,
            unitPrice: it.unitPrice,
          })),
        services: parsedDetails?.services || [],
        installFeeAmount: parsedDetails?.installFeeAmount || 0,
      },
    });
  } catch (error) {
    console.error("Receipt lookup error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan sistem" }, { status: 500 });
  }
}
