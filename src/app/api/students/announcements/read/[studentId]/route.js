import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: List read announcement IDs for this student
export async function GET(req, { params }) {
  const { studentId } = await params;
  if (!studentId) return NextResponse.json({ error: "Missing studentId" }, { status: 400 });
  const reads = await prisma.announcementRead.findMany({
    where: { studentId: Number(studentId) },
    select: { announcementId: true }
  });
  return NextResponse.json({ readIds: reads.map(r => r.announcementId) });
}