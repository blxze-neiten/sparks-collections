import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "7d";

    const now = new Date();
    let startDate = new Date();

    switch (range) {
      case "24h":
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case "7d":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "90d":
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case "1y":
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // Today's sales
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const todaySales = await prisma.sale.aggregate({
      where: { createdAt: { gte: todayStart } },
      _sum: { finalAmount: true },
      _count: { id: true },
    });

    // This week's sales
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekSales = await prisma.sale.aggregate({
      where: { createdAt: { gte: weekStart } },
      _sum: { finalAmount: true },
      _count: { id: true },
    });

    // This month's sales
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthSales = await prisma.sale.aggregate({
      where: { createdAt: { gte: monthStart } },
      _sum: { finalAmount: true },
      _count: { id: true },
    });

    // Total sales (all time)
    const totalSales = await prisma.sale.aggregate({
      _sum: { finalAmount: true },
      _count: { id: true },
    });

    // Sales trend — daily breakdown
    const salesInRange = await prisma.sale.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true, finalAmount: true },
      orderBy: { createdAt: "asc" },
    });

    const trendMap = new Map<
      string,
      { date: string; amount: number; orders: number }
    >();
    salesInRange.forEach((sale) => {
      const date = sale.createdAt.toISOString().split("T")[0];
      if (!trendMap.has(date)) {
        trendMap.set(date, { date, amount: 0, orders: 0 });
      }
      const entry = trendMap.get(date)!;
      entry.amount += Number(sale.finalAmount);
      entry.orders += 1;
    });
    const salesTrend = Array.from(trendMap.values());

    // Top selling products
    const topProductsRaw = await prisma.saleItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true, total: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });

    const productIds = topProductsRaw.map((p) => p.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, sku: true },
    });

    const topProducts = topProductsRaw.map((tp) => ({
      productId: tp.productId,
      _sum: {
        quantity: Number(tp._sum.quantity) || 0,
        total: Number(tp._sum.total) || 0,
      },
      product: products.find((p) => p.id === tp.productId),
    }));

    // Payment methods breakdown
    const paymentsRaw = await prisma.payment.groupBy({
      by: ["method"],
      _sum: { amount: true },
      _count: { id: true },
    });

    const paymentMethods = paymentsRaw.map((pm) => ({
      method: pm.method,
      _sum: { amount: Number(pm._sum.amount) || 0 },
      _count: { id: pm._count.id },
    }));

    // Low stock alerts
    const lowStock = await prisma.product.findMany({
      where: { stockQty: { lte: 5 } },
      orderBy: { stockQty: "asc" },
      take: 10,
      select: { id: true, name: true, sku: true, stockQty: true },
    });

    return NextResponse.json({
      summary: {
        today: {
          amount: Number(todaySales._sum.finalAmount) || 0,
          orders: todaySales._count.id,
        },
        week: {
          amount: Number(weekSales._sum.finalAmount) || 0,
          orders: weekSales._count.id,
        },
        month: {
          amount: Number(monthSales._sum.finalAmount) || 0,
          orders: monthSales._count.id,
        },
        total: {
          amount: Number(totalSales._sum.finalAmount) || 0,
          orders: totalSales._count.id,
        },
      },
      salesTrend,
      topProducts,
      paymentMethods,
      lowStock,
    });
  } catch (error) {
    console.error("Failed to fetch reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 },
    );
  }
}
