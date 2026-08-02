import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rentals = await prisma.rental.findMany({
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(rentals);
  } catch (error) {
    console.error("Failed to fetch rentals:", error);
    return NextResponse.json(
      { error: "Failed to fetch rentals" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Generate invoice number
    const count = await prisma.rental.count();
    const invoiceNo = `REN-${String(count + 1).padStart(3, "0")}`;

    const rental = await prisma.rental.create({
      data: {
        invoiceNo,
        customerId: body.customerId,
        userId: body.userId,
        startDate: new Date(body.startDate),
        endDate: new Date(body.endDate),
        deposit: body.deposit,
        totalAmount: body.totalAmount,
        status: "ACTIVE",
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

    return NextResponse.json(rental, { status: 201 });
  } catch (error) {
    console.error("Failed to create rental:", error);
    return NextResponse.json(
      { error: "Failed to create rental" },
      { status: 500 },
    );
  }
}
