
import { NextResponse } from "next/server";
import { calculateCosts } from "@/utils/costCalculator";
import { recommendCloudModel } from "@/utils/recommendationEngine";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      users,
      traffic,
      storage,
      dataTransfer,
      needsOSControl,
      dataOnCampus,
    } = body;

    // Validate user count
    if (!Number.isInteger(users) || users < 1) {
      return NextResponse.json(
        { success: false, message: "Users must be a positive integer." },
        { status: 400 }
      );
    }

    // Validate the 24-hour traffic curve
    if (
      !Array.isArray(traffic) ||
      traffic.length !== 24 ||
      traffic.some(
        (value) =>
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Traffic must contain exactly 24 non-negative numbers.",
        },
        { status: 400 }
      );
    }

    // Validate storage and data transfer
    if (
      typeof storage !== "number" ||
      !Number.isFinite(storage) ||
      storage < 0 ||
      typeof dataTransfer !== "number" ||
      !Number.isFinite(dataTransfer) ||
      dataTransfer < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Storage and data transfer must be non-negative numbers.",
        },
        { status: 400 }
      );
    }

    // Validate boolean requirements
    if (
      typeof needsOSControl !== "boolean" ||
      typeof dataOnCampus !== "boolean"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "OS control and campus data requirements must be true or false.",
        },
        { status: 400 }
      );
    }

    const costs = calculateCosts({
      users,
      traffic,
      storage,
      dataTransfer,
    });

    const recommendation = recommendCloudModel({
      users,
      needsOSControl,
      dataOnCampus,
    });

    return NextResponse.json({
      success: true,
      recommendation,
      costs,
    });
  } catch (error) {
    console.error("Estimate API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to calculate cloud estimate. Check your request data.",
      },
      { status: 400 }
    );
  }
}
