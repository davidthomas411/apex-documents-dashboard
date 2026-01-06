import { put, list } from '@vercel/blob'
import { NextResponse } from 'next/server'

// GET - Retrieve metadata for a site
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const siteId = searchParams.get('siteId')
    
    if (!siteId) {
      return NextResponse.json({ error: 'siteId is required' }, { status: 400 })
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN
    if (!token) {
      console.error('[v0] BLOB_READ_WRITE_TOKEN not configured')
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 })
    }

    const metadataPath = `metadata/${siteId}.json`
    
    const { blobs } = await list({ 
      prefix: metadataPath,
      token 
    })
    
    if (blobs.length === 0) {
      // Return empty metadata if not found
      return NextResponse.json({
        siteId,
        standards: {
          '8': [],
          '10': [],
          '11': [],
          '12': []
        }
      }, {
        headers: {
          'Cache-Control': 'public, max-age=60, stale-while-revalidate=300'
        }
      })
    }

    // Fetch the metadata file from the blob URL
    const response = await fetch(blobs[0].url)
    const metadata = await response.json()
    
    return NextResponse.json(metadata, {
      headers: {
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=300'
      }
    })
  } catch (error) {
    console.error('Error fetching metadata:', error)
    return NextResponse.json(
      { error: 'Failed to fetch metadata', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST - Save metadata for a site
export async function POST(request: Request) {
  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN
    if (!token) {
      console.error('[v0] BLOB_READ_WRITE_TOKEN not configured')
      return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 })
    }

    const body = await request.json()
    const { siteId, standards } = body

    if (!siteId) {
      return NextResponse.json({ error: 'siteId is required' }, { status: 400 })
    }

    const metadataPath = `metadata/${siteId}.json`
    
    const metadata = {
      siteId,
      standards,
      lastUpdated: new Date().toISOString()
    }

    console.log('[v0] Saving metadata to Blob:', metadataPath)

    // Upload metadata to Blob with explicit token
    const blob = await put(metadataPath, JSON.stringify(metadata, null, 2), {
      access: 'public',
      contentType: 'application/json',
      token,
      allowOverwrite: true, // Allow updating existing metadata
      cacheControlMaxAge: 0, // Disable caching for metadata
    })

    console.log('[v0] Metadata saved successfully:', blob.url)

    return NextResponse.json({ success: true, url: blob.url })
  } catch (error) {
    console.error('[v0] Error saving metadata:', error)
    return NextResponse.json(
      { error: 'Failed to save metadata', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
