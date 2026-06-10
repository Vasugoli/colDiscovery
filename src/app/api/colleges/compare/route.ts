import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const idsString = url.searchParams.get("ids");

    if (!idsString) {
      return NextResponse.json(
        { error: "Missing ids query parameter" },
        { status: 400 }
      );
    }

    const ids = idsString.split(",").filter((id) => id.trim() !== "");

    if (ids.length === 0) {
      return NextResponse.json(
        { error: "Invalid ids query parameter" },
        { status: 400 }
      );
    }

    if (ids.length > 3) {
      return NextResponse.json(
        { error: "Maximum of 3 colleges can be compared" },
        { status: 400 }
      );
    }

    const colleges = await prisma.college.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    // Maintain the order of IDs as requested in query parameters
    const orderedColleges = ids
      .map((id) => colleges.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => !!c);

    return NextResponse.json(orderedColleges);
  } catch (error) {
    console.error("Error in GET /api/colleges/compare:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
