import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const rental = await prisma.rental.update({
      where: { id },
      data: {
        status: "RETURNED",
        returnDate: new Date(),
        lateFee: body.lateFee || 0,
        damageFee: body.damageFee || 0,
        notes: body.notes || undefined,
      },
      include: {
        customer: {
          select: { name: true },
        },
        items: {
          include: {
            product: {
              select: { name: true },
            },
          },
        },
      },
    });

    return NextResponse.json(rental);
  } catch (error) {
    console.error("Failed to process return:", error);
    return NextResponse.json(
      { error: "Failed to process return" },
      { status: 500 },
    );
  }
}
