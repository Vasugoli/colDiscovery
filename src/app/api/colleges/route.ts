import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { collegeQuerySchema } from "@/validations";
import { CollegeType } from "../../../generated/prisma";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    
    // Extract query parameters
    const queryParams = {
      search: url.searchParams.get("search") || undefined,
      state: url.searchParams.get("state") || undefined,
      type: url.searchParams.get("type") || undefined,
      minRating: url.searchParams.get("minRating") || undefined,
      maxFees: url.searchParams.get("maxFees") || undefined,
      page: url.searchParams.get("page") || undefined,
      limit: url.searchParams.get("limit") || undefined,
      sort: url.searchParams.get("sort") || undefined,
    };

    // Validate using Zod
    const parsed = collegeQuerySchema.safeParse(queryParams);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { search, state, type, minRating, maxFees, page, limit, sort } = parsed.data;

    // Build the query where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ];
    }

    if (state) {
      where.state = { equals: state, mode: "insensitive" };
    }

    if (type) {
      where.type = type;
    }

    if (minRating !== undefined) {
      where.rating = { gte: minRating };
    }

    // Fetch all records that match criteria, since we might need to sort by JSON in-memory
    let colleges = await prisma.college.findMany({
      where,
      orderBy: sort === "name" 
        ? { name: "asc" } 
        : sort === "rating" 
          ? { rating: "desc" } 
          : undefined,
    });

    // Filter by maxFees in-memory because querying JSON fields can be tricky/database-dependent
    if (maxFees !== undefined) {
      colleges = colleges.filter((college) => {
        const fees = college.fees as any;
        return fees && typeof fees.undergraduate === "number" && fees.undergraduate <= maxFees;
      });
    }

    // Sort in-memory if sort is fees (Low to High as specified in DESIGN.md)
    if (sort === "fees") {
      colleges.sort((a, b) => {
        const feesA = (a.fees as any)?.undergraduate || 0;
        const feesB = (b.fees as any)?.undergraduate || 0;
        return feesA - feesB;
      });
    }

    // Pagination
    const total = colleges.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const paginatedColleges = colleges.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      colleges: paginatedColleges,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Error in GET /api/colleges:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
