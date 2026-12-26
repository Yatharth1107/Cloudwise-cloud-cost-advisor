
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Scenario from "@/models/Scenario";

// POST: Save a new scenario
export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    const scenario = await Scenario.create({
      name: body.name,
      users: body.users,
      traffic: body.traffic,
      storage: body.storage,
      dataTransfer: body.dataTransfer,
      needsOSControl: body.needsOSControl,
      dataOnCampus: body.dataOnCampus,
    });

    return NextResponse.json(
      { success: true, scenario },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save scenario error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save scenario" },
      { status: 500 }
    );
  }
}

// GET: Fetch all saved scenarios
export async function GET() {
  try {
    await connectDB();

    const scenarios = await Scenario.find().sort({
      createdAt: -1,
    });

    return NextResponse.json(
      { success: true, scenarios },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch scenario error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch scenario" },
      { status: 500 }
    );
  }
}
