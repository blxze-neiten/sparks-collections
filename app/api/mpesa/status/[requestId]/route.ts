import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ requestId: string }> },
) {
  try {
    const { requestId } = await params;

    const sale = await prisma.sale.findUnique({
      where: { mpesaRequestId: requestId },
      select: { id: true, status: true, mpesaStatus: true, invoiceNo: true },
    });

    if (!sale) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      requestId,
      saleId: sale.id,
      status: sale.status,
      mpesaStatus: sale.mpesaStatus,
      invoiceNo: sale.invoiceNo,
      paid: sale.mpesaStatus === "PAID",
    });
  } catch (error) {
    console.error("Failed to check status:", error);
    return NextResponse.json(
      { error: "Failed to check status" },
      { status: 500 },
    );
  }
}
