import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hash } from "bcryptjs";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        role: {
          select: { id: true, name: true, permissions: true },
        },
      },
    });

    // Remove password from response
    const safeUsers = users.map((u) => {
      const { password, ...rest } = u as any;
      return rest;
    });

    return NextResponse.json(safeUsers);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.email || !body.name || !body.password) {
      return NextResponse.json(
        { error: "Email, name, and password are required" },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existing) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 },
      );
    }

    const hashedPassword = await hash(body.password, 12);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name,
        phone: body.phone || null,
        password: hashedPassword,
        roleId: body.roleId,
        isActive: body.isActive ?? true,
      },
      include: {
        role: { select: { id: true, name: true } },
      },
    });

    const { password, ...safeUser } = user as any;
    return NextResponse.json(safeUser, { status: 201 });
  } catch (error) {
    console.error("Failed to create user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 },
    );
  }
}
