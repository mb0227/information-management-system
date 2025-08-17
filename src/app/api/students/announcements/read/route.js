import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST: Mark as read
export async function POST(req) {
  try {
    const { announcementId, studentId } = await req.json();
    if (!announcementId || !studentId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    await prisma.announcementRead.upsert({
      where: { announcementId_studentId: { announcementId, studentId } },
      update: { readAt: new Date() },
      create: { announcementId, studentId, readAt: new Date() }
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
