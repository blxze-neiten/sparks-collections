import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestId, resultCode, transactionId } = body;

    const isSuccess = resultCode === 0 || resultCode === "0";

    const sale = await prisma.sale.findUnique({
      where: { mpesaRequestId: requestId },
    });

    if (!sale) {
      return NextResponse.json({ error: "Sale not found" }, { status: 404 });
    }

    if (isSuccess) {
      await prisma.$transaction(async (tx) => {
        await tx.sale.update({
          where: { id: sale.id },
          data: {
            status: "COMPLETED",
            mpesaStatus: "PAID",
          },
        });

        await tx.payment.create({
          data: {
            saleId: sale.id,
            amount: sale.finalAmount,
            method: "M-PESA",
            referenceNo: transactionId || requestId,
          },
        });

        const items = await tx.saleItem.findMany({
          where: { saleId: sale.id },
        });

        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stockQty: { decrement: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: "OUT",
              quantity: item.quantity,
              reason: `Sale ${sale.invoiceNo}`,
            },
          });
        }
      });
    } else {
      await prisma.sale.update({
        where: { id: sale.id },
        data: { mpesaStatus: "FAILED" },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("M-Pesa callback failed:", error);
    return NextResponse.json({ error: "Callback failed" }, { status: 500 });
  }
}
