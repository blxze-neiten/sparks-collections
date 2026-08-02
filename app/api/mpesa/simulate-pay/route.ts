import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestId } = body;

    const callbackRes = await fetch(
      `${process.env.NEXTAUTH_URL || process.env.AUTH_URL || "http://localhost:3000"}/api/mpesa/callback`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          resultCode: 0,
          resultDesc: "Success",
          transactionId: "SIM" + Date.now(),
        }),
      },
    );

    if (callbackRes.ok) {
      return NextResponse.json({
        success: true,
        message: "Payment simulated successfully",
      });
    } else {
      return NextResponse.json({ error: "Callback failed" }, { status: 500 });
    }
  } catch (error) {
    console.error("Simulate pay failed:", error);
    return NextResponse.json({ error: "Simulation failed" }, { status: 500 });
  }
}
