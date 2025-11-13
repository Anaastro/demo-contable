import { NextResponse } from "next/server";
import { adminDb } from "@/app/lib/firebaseAdmin";

export async function GET() {
  const snapshot = await adminDb.collection("contable").get();
  const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const docRef = await adminDb.collection("contable").add({
    ...body,
    fecha: new Date().toISOString(),
  });
  return NextResponse.json({ id: docRef.id, ...body });
}
