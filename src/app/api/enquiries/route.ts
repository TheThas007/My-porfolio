import { NextResponse } from "next/server";
import { generateReferenceId } from "@/lib/ask-thasz/reference-id";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const referenceId = generateReferenceId();

    // Log received enquiry for record keeping
    console.log(`[Ask Thasz] New enquiry received: ${referenceId}`, {
      service: body.service,
      contact: body.contact?.fullName,
      phone: body.contact?.phone,
      language: body.language,
    });

    return NextResponse.json({
      success: true,
      referenceId,
      id: "enq_" + Date.now(),
      message: "Enquiry submitted successfully",
    });
  } catch (error: any) {
    console.error("[Ask Thasz] Enquiry submission error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to process enquiry" },
      { status: 500 }
    );
  }
}

