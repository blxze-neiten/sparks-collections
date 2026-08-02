import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const movements = await prisma.stockMovement.findMany({
      include: {
        product: {
          select: { name: true, sku: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json(movements);
  } catch (error) {
    console.error("Failed to fetch stock movements:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock movements" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { productId, type, quantity, reason } = body;

    if (!productId || !type || quantity === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get current product
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Calculate new stock quantity based on movement type
    let newStockQty = product.stockQty;

    if (type === "IN") {
      newStockQty += quantity;
    } else if (type === "OUT") {
      newStockQty -= quantity;
    } else if (type === "ADJUSTMENT") {
      newStockQty = quantity;
    } else if (type === "DAMAGED") {
      newStockQty -= quantity;
    }

    // Prevent negative stock
    if (newStockQty < 0) {
      newStockQty = 0;
    }

    // Update product stock
    await prisma.product.update({
      where: { id: productId },
      data: { stockQty: newStockQty },
    });

    // Create stock movement record
    const movement = await prisma.stockMovement.create({
      data: {
        productId,
        type,
        quantity,
        reason: reason || null,
      },
      include: {
        product: {
          select: { name: true, sku: true },
        },
      },
    });

    return NextResponse.json(movement, { status: 201 });
  } catch (error) {
    console.error("Failed to create stock movement:", error);
    return NextResponse.json(
      { error: "Failed to create stock movement" },
      { status: 500 },
    );
  }
}
