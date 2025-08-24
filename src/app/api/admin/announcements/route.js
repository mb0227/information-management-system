import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/admin/announcements
export async function POST(req) {
  try {
    const { title, body } = await req.json();
    if (!title || !body) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const announcement = await prisma.announcement.create({
      data: { title, body, createdAt: new Date() }
    });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}