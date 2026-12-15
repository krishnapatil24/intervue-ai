
import { NextResponse } from "next/server";

import { findAllEvaluations } from "../../../features/evaluation/evaluation.repository";

export async function GET() {
  try {
    const evaluations = findAllEvaluations();

    return NextResponse.json({
      success: true,
      count: evaluations.length,
      data: evaluations,
    });
  } catch (error) {
    console.error("[History API] Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch interview history.",
      },
      { status: 500 }
    );
  }
}
