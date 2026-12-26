
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Scenario from "@/models/Scenario";
import mongoose from "mongoose";

// GET: Fetch one scenario
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid scenario ID" },
        { status: 400 }
      );
    }

    const scenario = await Scenario.findById(id);

    if (!scenario) {
      return NextResponse.json(
        { success: false, message: "Scenario not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, scenario },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch single scenario error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch scenario" },
      { status: 500 }
    );
  }
}

// DELETE: Delete one scenario
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid scenario ID" },
        { status: 400 }
      );
    }

    const deletedScenario = await Scenario.findByIdAndDelete(id);

    if (!deletedScenario) {
      return NextResponse.json(
        { success: false, message: "Scenario not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Scenario deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete scenario error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete scenario" },
      { status: 500 }
    );
  }
}
