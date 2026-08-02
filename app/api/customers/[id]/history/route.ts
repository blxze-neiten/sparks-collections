import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const [sales, rentals] = await Promise.all([
      prisma.sale.findMany({
        where: { customerId: id },
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: {
              product: { select: { name: true } },
            },
          },
        },
      }),
      prisma.rental.findMany({
        where: { customerId: id },
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: {
              product: { select: { name: true } },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({ sales, rentals });
  } catch (error) {
    console.error("Failed to fetch customer history:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer history" },
      { status: 500 },
    );
  }
}
