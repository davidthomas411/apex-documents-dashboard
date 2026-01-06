import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Upload request received")

    const formData = await request.formData()
    const file = formData.get("file") as File
    const standardId = formData.get("standardId") as string
    const evidenceId = formData.get("evidenceId") as string
    const siteId = formData.get("siteId") as string | null

    if (!file) {
      console.error("[v0] No file provided in request")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    console.log("[v0] Uploading file:", file.name, "Size:", file.size)

    const path = siteId
      ? `apex-documents/${siteId}/${standardId}/${evidenceId}/${file.name}`
      : `apex-documents/${standardId}/${evidenceId}/${file.name}`

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error("[v0] BLOB_READ_WRITE_TOKEN not found")
      return NextResponse.json(
        { error: "Blob storage not configured. Please check environment variables." },
        { status: 500 },
      )
    }

    const blob = await put(path, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: true, // Add random suffix to prevent duplicate filename conflicts
    })

    console.log("[v0] Upload successful:", blob.url)

    return NextResponse.json({
      url: blob.url,
      filename: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      siteId: siteId || undefined,
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json(
      {
        error: "Upload failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
