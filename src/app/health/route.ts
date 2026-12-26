
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      roll_no: "2500320101360",
      problem: 2,
      commit: process.env.VERCEL_GIT_COMMIT_SHA || "local",
    },
    { status: 200 }
  );
}
