// app/api/templates/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { templates } from "@/lib/db/schema";

export async function GET() {
  try {
    const allTemplates = await db.select().from(templates);

    return NextResponse.json(allTemplates);
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      { error: "Failed to fetch templates" },
      { status: 500 }
    );
  }
}
