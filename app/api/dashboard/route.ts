import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    // ── KPIs ──
    const todaySales = await prisma.sale.aggregate({
      where: { createdAt: { gte: todayStart } },
      _sum: { finalAmount: true },
      _count: { id: true },
    });

    const totalProducts = await prisma.product.count({
      where: { isActive: true },
    });
    const activeRentals = await prisma.rental.count({
      where: { status: "ACTIVE" },
    });

    const allProducts = await prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, stockQty: true, minStock: true },
    });
    const lowStockCount = allProducts.filter(
      (p) => p.stockQty <= p.minStock,
    ).length;

    // ── Recent Sales ──
    const recentSales = await prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true } },
        user: { select: { name: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    });

    // ── Recent Rentals ──
    const recentRentals = await prisma.rental.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    });

    // ── Recent Stock Movements ──
    const recentStockMovements = await prisma.stockMovement.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { product: { select: { name: true, sku: true } } },
    });

    // ── Low Stock Products (for alert panel) ──
    const lowStockProducts = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { stockQty: "asc" },
      take: 5,
      select: {
        id: true,
        name: true,
        sku: true,
        stockQty: true,
        minStock: true,
      },
    });
    const lowStockItems = lowStockProducts.filter(
      (p) => p.stockQty <= p.minStock,
    );

    // ── 7-Day Sales Trend ──
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const daySales = await prisma.sale.aggregate({
        where: { createdAt: { gte: dayStart, lt: dayEnd } },
        _sum: { finalAmount: true },
        _count: { id: true },
      });

      trend.push({
        date: d.toISOString().split("T")[0],
        amount: Number(daySales._sum.finalAmount) || 0,
        orders: daySales._count.id,
      });
    }

    return NextResponse.json({
      kpi: {
        todayRevenue: Number(todaySales._sum.finalAmount) || 0,
        todayOrders: todaySales._count.id,
        totalProducts,
        activeRentals,
        lowStockCount,
      },
      recentSales,
      recentRentals,
      recentStockMovements,
      lowStockItems,
      trend,
    });
  } catch (error) {
    console.error("Failed to fetch dashboard:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 },
    );
  }
}
