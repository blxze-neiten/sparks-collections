import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sales = await prisma.sale.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        customer: {
          select: { name: true, phone: true },
        },
        items: {
          include: {
            product: {
              select: { name: true, sku: true },
            },
          },
        },
      },
    });

    return NextResponse.json(sales);
  } catch (error) {
    console.error("Failed to fetch sales:", error);
    return NextResponse.json(
      { error: "Failed to fetch sales" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // M-Pesa sales are handled by /api/mpesa/initiate
    if (body.paymentMethod === "M-PESA") {
      return NextResponse.json(
        { error: "Use /api/mpesa/initiate for M-Pesa payments" },
        { status: 400 },
      );
    }

    // Generate invoice number
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, "");
    const count = await prisma.sale.count({
      where: {
        createdAt: {
          gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        },
      },
    });
    const invoiceNo = `INV-${dateStr}-${String(count + 1).padStart(3, "0")}`;

    // Calculate totals
    const subtotal = body.items.reduce(
      (sum: number, item: any) => sum + item.total,
      0,
    );
    const discount = body.discount || 0;
    const tax = body.tax || 0;
    const finalAmount = subtotal - discount + tax;

    // Create sale with items and payment
    const sale = await prisma.$transaction(async (tx) => {
      // Create the sale
      const newSale = await tx.sale.create({
        data: {
          invoiceNo,
          customerId: body.customerId || null,
          userId: body.userId,
          totalAmount: subtotal,
          discount,
          tax,
          finalAmount,
          status: "COMPLETED",
          notes: body.notes || null,
          items: {
            create: body.items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.total,
            })),
          },
        },
      });

      // Create payment record
      await tx.payment.create({
        data: {
          saleId: newSale.id,
          amount: finalAmount,
          method: body.paymentMethod,
          referenceNo: body.referenceNo || null,
        },
      });

      // Reduce stock for each item
      for (const item of body.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQty: {
              decrement: item.quantity,
            },
          },
        });

        // Record stock movement
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "OUT",
            quantity: item.quantity,
            reason: `Sale ${invoiceNo}`,
          },
        });
      }

      return newSale;
    });

    return NextResponse.json(sale, { status: 201 });
  } catch (error) {
    console.error("Failed to create sale:", error);
    return NextResponse.json(
      { error: "Failed to create sale" },
      { status: 500 },
    );
  }
}
