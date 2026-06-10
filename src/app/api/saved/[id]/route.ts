import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/../auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { id: collegeId } = await params;

    if (!collegeId) {
      return NextResponse.json(
        { error: "Missing collegeId parameter" },
        { status: 400 }
      );
    }

    // Delete using the compound unique index
    await prisma.savedCollege.delete({
      where: {
        userId_collegeId: {
          userId: session.user.id,
          collegeId,
        },
      },
    });

    return NextResponse.json({ success: true, message: "College unsaved successfully" });
  } catch (error: any) {
    // Handle Record to delete not found
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Bookmark not found or already deleted" },
        { status: 404 }
      );
    }

    console.error("Error in DELETE /api/saved/[id]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
