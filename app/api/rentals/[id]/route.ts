import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const rental = await prisma.rental.findUnique({
      where: { id },
      include: {
        customer: true,
        user: {
          select: { name: true },
        },
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
      },
    });

    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    return NextResponse.json(rental);
  } catch (error) {
    console.error("Failed to fetch rental:", error);
    return NextResponse.json(
      { error: "Failed to fetch rental" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const rental = await prisma.rental.update({
      where: { id },
      data: {
        status: body.status,
        returnDate: body.returnDate ? new Date(body.returnDate) : undefined,
        lateFee: body.lateFee,
        damageFee: body.damageFee,
        notes: body.notes,
      },
    });

    return NextResponse.json(rental);
  } catch (error) {
    console.error("Failed to update rental:", error);
    return NextResponse.json(
      { error: "Failed to update rental" },
      { status: 500 },
    );
  }
}
