
import { NextResponse } from "next/server";
import { simulateElasticity } from "@/utils/elasticitySimulator";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { traffic, instanceCapacity, hourlyCost } = body;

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

    if (
      typeof instanceCapacity !== "number" ||
      !Number.isFinite(instanceCapacity) ||
      instanceCapacity <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Instance capacity must be a positive number.",
        },
        { status: 400 }
      );
    }

    if (
      typeof hourlyCost !== "number" ||
      !Number.isFinite(hourlyCost) ||
      hourlyCost < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Hourly cost must be a non-negative number.",
        },
        { status: 400 }
      );
    }

    const simulation = simulateElasticity({
      traffic,
      instanceCapacity,
      hourlyCost,
    });

    return NextResponse.json({
      success: true,
      simulation,
    });
  } catch (error) {
    console.error("Elasticity simulation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Elasticity simulation failed. Check your request data.",
      },
      { status: 400 }
    );
  }
}
