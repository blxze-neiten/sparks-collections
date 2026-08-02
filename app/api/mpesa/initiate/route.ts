import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function generateRequestId() {
  return (
    "MPESA-" +
    Date.now() +
    "-" +
    Math.random().toString(36).substring(2, 8).toUpperCase()
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerId, userId, items, discount, tax, phone, notes } = body;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone.match(/^254[0-9]{9}$/)) {
      return NextResponse.json(
        { error: "Valid M-Pesa phone required (e.g. +254712345678)" },
        { status: 400 },
      );
    }

    // Generate unique invoice number (random suffix avoids collisions)
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const invoiceNo = `INV-${dateStr}-${randomSuffix}`;

    const subtotal = items.reduce(
      (sum: number, item: any) => sum + item.total,
      0,
    );
    const discountAmount = discount || 0;
    const taxAmount = tax || 0;
    const finalAmount = subtotal - discountAmount + taxAmount;

    const requestId = generateRequestId();

    // Create PENDING sale in database
    const sale = await prisma.sale.create({
      data: {
        invoiceNo,
        customerId: customerId || null,
        userId,
        totalAmount: subtotal,
        discount: discountAmount,
        tax: taxAmount,
        finalAmount,
        status: "PENDING",
        mpesaRequestId: requestId,
        mpesaStatus: "PENDING",
        mpesaPhone: phone,
        notes: notes || null,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total,
          })),
        },
      },
    });

    // ── REAL DARAJA STK PUSH ──
    const env = process.env.MPESA_ENVIRONMENT || "sandbox";
    const baseUrl =
      env === "production"
        ? "https://api.safaricom.co.ke"
        : "https://sandbox.safaricom.co.ke";

    const shortcode = process.env.MPESA_SHORTCODE!;
    const passkey = process.env.MPESA_PASSKEY!;

    function getTimestamp() {
      const now = new Date();
      return now
        .toISOString()
        .replace(/[^0-9]/g, "")
        .slice(0, 14);
    }

    function getPassword(
      shortcode: string,
      passkey: string,
      timestamp: string,
    ) {
      const str = shortcode + passkey + timestamp;
      return Buffer.from(str).toString("base64");
    }

    async function getAccessToken() {
      const consumerKey = process.env.MPESA_CONSUMER_KEY!;
      const consumerSecret = process.env.MPESA_CONSUMER_SECRET!;
      const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString(
        "base64",
      );

      const res = await fetch(
        `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
        {
          method: "GET",
          headers: { Authorization: `Basic ${auth}` },
        },
      );

      if (!res.ok) throw new Error("Failed to get M-Pesa access token");
      const data = await res.json();
      return data.access_token as string;
    }

    const timestamp = getTimestamp();
    const password = getPassword(shortcode, passkey, timestamp);
    const callbackUrl = `${process.env.NEXTAUTH_URL}/api/mpesa/callback`;
    const accessToken = await getAccessToken();

    const stkPayload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.ceil(Number(finalAmount)),
      PartyA: cleanPhone,
      PartyB: shortcode,
      PhoneNumber: cleanPhone,
      CallBackURL: callbackUrl,
      AccountReference: invoiceNo,
      TransactionDesc: `Payment for ${invoiceNo}`,
    };

    const stkRes = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(stkPayload),
    });

    if (!stkRes.ok) {
      const err = await stkRes.text();
      console.error("Daraja STK Push failed:", err);
      await prisma.sale.update({
        where: { id: sale.id },
        data: { mpesaStatus: "FAILED" },
      });
      return NextResponse.json(
        { error: "M-Pesa STK Push failed. Please try again." },
        { status: 502 },
      );
    }

    const stkData = await stkRes.json();
    console.log("Daraja STK Response:", stkData);

    return NextResponse.json({
      success: true,
      requestId,
      saleId: sale.id,
      checkoutRequestId: stkData.CheckoutRequestID,
      message: `STK Push sent to ${phone}. Check your phone and enter M-Pesa PIN.`,
    });
  } catch (error) {
    console.error("Failed to initiate M-Pesa:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment" },
      { status: 500 },
    );
  }
}
