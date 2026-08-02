import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        user: {
          select: { name: true },
        },
        items: {
          include: {
            product: {
              select: { name: true, sku: true },
            },
          },
        },
        payments: true,
      },
    });

    if (!sale) {
      return NextResponse.json({ error: "Sale not found" }, { status: 404 });
    }

    return NextResponse.json(sale);
  } catch (error) {
    console.error("Failed to fetch sale:", error);
    return NextResponse.json(
      { error: "Failed to fetch sale" },
      { status: 500 },
    );
  }
}
