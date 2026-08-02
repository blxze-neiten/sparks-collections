import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const created: string[] = [];

    // ── LOW STOCK ALERTS ──
    const lowStockProducts = await prisma.product.findMany({
      where: {
        stockQty: { lte: prisma.product.fields.minStock },
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        sku: true,
        stockQty: true,
        minStock: true,
      },
    });

    for (const product of lowStockProducts) {
      const title = "Low Stock Alert";
      const message = `${product.name} (${product.sku}) is running low. Only ${product.stockQty} left (minimum: ${product.minStock}).`;

      const existing = await prisma.notification.findFirst({
        where: {
          type: "LOW_STOCK",
          title,
          message,
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      });

      if (!existing) {
        await prisma.notification.create({
          data: { type: "LOW_STOCK", title, message },
        });
        created.push(`Low stock: ${product.name}`);
      }
    }

    // ── OVERDUE RENTALS ──
    const now = new Date();
    const overdueRentals = await prisma.rental.findMany({
      where: {
        status: "ACTIVE",
        endDate: { lt: now },
      },
      include: { customer: { select: { name: true, phone: true } } },
    });

    for (const rental of overdueRentals) {
      const daysOverdue = Math.ceil(
        (now.getTime() - new Date(rental.endDate).getTime()) /
          (1000 * 60 * 60 * 24),
      );
      const title = "Overdue Rental";
      const message = `Rental ${rental.invoiceNo} for ${rental.customer?.name || "Unknown"} is ${daysOverdue} day${daysOverdue !== 1 ? "s" : ""} overdue. Was due back on ${new Date(rental.endDate).toLocaleDateString("en-GB")}.`;

      const existing = await prisma.notification.findFirst({
        where: {
          type: "OVERDUE_RENTAL",
          title,
          message,
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      });

      if (!existing) {
        await prisma.notification.create({
          data: { type: "OVERDUE_RENTAL", title, message },
        });
        created.push(`Overdue rental: ${rental.invoiceNo}`);
      }
    }

    return NextResponse.json({
      success: true,
      created,
      totalCreated: created.length,
    });
  } catch (error) {
    console.error("Failed to generate notifications:", error);
    return NextResponse.json(
      { error: "Failed to generate notifications" },
      { status: 500 },
    );
  }
}
