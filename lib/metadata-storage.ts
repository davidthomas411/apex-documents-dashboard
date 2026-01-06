// Client-side helper functions for metadata storage

export interface Document {
  id: string
  name: string
  type: "pdf" | "excel" | "link"
  url?: string
  uploadedDate?: string
  status: "complete" | "pending" | "missing"
  tags?: string[]
  size?: number
}

export interface EvidenceIndicator {
  id: string
  code: string
  title: string
  description: string
  required: boolean
  reportCount?: string
  documents: Document[]
  notApplicable?: boolean
}

export interface SiteMetadata {
  siteId: string
  standards: {
    '8': EvidenceIndicator[]
    '10': EvidenceIndicator[]
    '11': EvidenceIndicator[]
    '12': EvidenceIndicator[]
  }
  lastUpdated?: string
}

// Fetch metadata for a site from Blob storage
export async function fetchSiteMetadata(siteId: string): Promise<SiteMetadata> {
  try {
    const timestamp = Date.now()
    const response = await fetch(`/api/metadata?siteId=${siteId}&_t=${timestamp}`)
    if (!response.ok) {
      throw new Error('Failed to fetch metadata')
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching site metadata:', error)
    // Return empty metadata structure on error
    return {
      siteId,
      standards: {
        '8': [],
        '10': [],
        '11': [],
        '12': []
      }
    }
  }
}

// Save metadata for a site to Blob storage
export async function saveSiteMetadata(siteId: string, standards: SiteMetadata['standards']): Promise<boolean> {
  try {
    const response = await fetch('/api/metadata', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteId, standards })
    })
    
    if (!response.ok) {
      throw new Error('Failed to save metadata')
    }
    
    return true
  } catch (error) {
    console.error('Error saving site metadata:', error)
    return false
  }
}

// Fetch all site metadata for admin dashboard
export async function fetchAllSitesMetadata(siteIds: string[]): Promise<SiteMetadata[]> {
  const promises = siteIds.map(siteId => fetchSiteMetadata(siteId))
  return Promise.all(promises)
}
