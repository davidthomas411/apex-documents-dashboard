"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, FileText, FileSpreadsheet, Link, Tag, ExternalLink, Trash2, Building2 } from 'lucide-react'
import { TagDialog } from "./tag-dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { fetchAllSitesMetadata, type EvidenceIndicator, fetchSiteMetadata, saveSiteMetadata } from "@/lib/metadata-storage"

interface DocumentMetadata {
  id: string
  name: string
  type: "pdf" | "excel" | "link"
  url?: string
  uploadedDate: string
  standardId: string
  standardTitle: string
  evidenceId: string
  evidenceCode: string
  tags: string[]
  size?: number
  siteId?: string // Added siteId to track which site uploaded the document
  siteName?: string // Added siteName for display
}

const sites = [
  { id: "einstein-montgomery", name: "Einstein Medical Center Montgomery" },
  { id: "abington", name: "Jefferson Abington Hospital" },
  { id: "northeast", name: "Jefferson Torresdale Hospital" },
  { id: "einstein-philadelphia", name: "Einstein Medical Center Philadelphia" },
  { id: "center-city", name: "Thomas Jefferson University Hospital" },
  { id: "cherry-hill", name: "Jefferson Cherry Hill" },
  { id: "washington-township", name: "Jefferson Washington Township" },
]

export function AdminDashboard() {
  const [documents, setDocuments] = useState<DocumentMetadata[]>([])
  const [filteredDocuments, setFilteredDocuments] = useState<DocumentMetadata[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStandard, setSelectedStandard] = useState<string>("all")
  const [selectedTag, setSelectedTag] = useState<string>("all")
  const [selectedSite, setSelectedSite] = useState<string>("all") // Added site filter
  const [allTags, setAllTags] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [tagDialogOpen, setTagDialogOpen] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<DocumentMetadata | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [documentToDelete, setDocumentToDelete] = useState<DocumentMetadata | null>(null)

  useEffect(() => {
    const loadDocuments = async () => {
      const allDocs: DocumentMetadata[] = []
      const tagsSet = new Set<string>()

      const standards = [
        { id: "8", title: "Radiation Safety" },
        { id: "10", title: "Facility and Equipment" },
        { id: "11", title: "Information Management / TPS QA" },
        { id: "12", title: "Quality Management" },
      ]

      // Fetch metadata from Blob storage for all sites
      const allMetadata = await fetchAllSitesMetadata(sites.map(s => s.id))

      allMetadata.forEach((siteMetadata, index) => {
        const site = sites[index]
        
        standards.forEach((standard) => {
          const evidenceIndicators = siteMetadata.standards[standard.id as '8' | '10' | '11' | '12'] || []
          
          evidenceIndicators.forEach((ei: EvidenceIndicator) => {
            if (ei.documents && ei.documents.length > 0) {
              ei.documents.forEach((doc: any) => {
                const tags = doc.tags || []
                tags.forEach((tag: string) => tagsSet.add(tag))

                allDocs.push({
                  id: doc.id,
                  name: doc.name,
                  type: doc.type,
                  url: doc.url,
                  uploadedDate: doc.uploadedDate,
                  standardId: standard.id,
                  standardTitle: standard.title,
                  evidenceId: ei.id,
                  evidenceCode: ei.code,
                  tags: tags,
                  size: doc.size,
                  siteId: site.id,
                  siteName: site.name,
                })
              })
            }
          })
        })
      })

      setDocuments(allDocs)
      setFilteredDocuments(allDocs)
      setAllTags(Array.from(tagsSet).sort())
      setIsLoading(false)
    }

    loadDocuments()
  }, [])

  useEffect(() => {
    let filtered = documents

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (doc) =>
          doc.name.toLowerCase().includes(query) ||
          doc.evidenceCode.toLowerCase().includes(query) ||
          doc.standardTitle.toLowerCase().includes(query) ||
          doc.siteName?.toLowerCase().includes(query) ||
          doc.tags.some((tag) => tag.toLowerCase().includes(query)),
      )
    }

    if (selectedStandard !== "all") {
      filtered = filtered.filter((doc) => doc.standardId === selectedStandard)
    }

    if (selectedTag !== "all") {
      filtered = filtered.filter((doc) => doc.tags.includes(selectedTag))
    }

    if (selectedSite !== "all") {
      filtered = filtered.filter((doc) => doc.siteId === selectedSite)
    }

    setFilteredDocuments(filtered)
  }, [searchQuery, selectedStandard, selectedTag, selectedSite, documents])

  const handleManageTags = (doc: DocumentMetadata) => {
    setSelectedDocument(doc)
    setTagDialogOpen(true)
  }

  const handleUpdateTags = async (docId: string, newTags: string[]) => {
    const updatedDocuments = documents.map((doc) => (doc.id === docId ? { ...doc, tags: newTags } : doc))
    setDocuments(updatedDocuments)

    const doc = updatedDocuments.find((d) => d.id === docId)
    if (doc && doc.siteId) {
      // Fetch current site metadata
      const metadata = await fetchSiteMetadata(doc.siteId)
      const standardKey = doc.standardId as '8' | '10' | '11' | '12'
      const evidenceIndicators = metadata.standards[standardKey]
      
      const evidenceIndex = evidenceIndicators.findIndex((ei: any) => ei.id === doc.evidenceId)

      if (evidenceIndex !== -1) {
        const docIndex = evidenceIndicators[evidenceIndex].documents.findIndex((d: any) => d.id === docId)
        if (docIndex !== -1) {
          evidenceIndicators[evidenceIndex].documents[docIndex].tags = newTags
          
          // Save updated metadata back to Blob
          await saveSiteMetadata(doc.siteId, metadata.standards)
        }
      }
    }

    const tagsSet = new Set<string>()
    updatedDocuments.forEach((doc) => doc.tags.forEach((tag) => tagsSet.add(tag)))
    setAllTags(Array.from(tagsSet).sort())
  }

  const confirmDelete = async () => {
    if (!documentToDelete) return

    // Delete from Blob storage
    if (documentToDelete.url && documentToDelete.url.includes("blob.vercel-storage.com")) {
      try {
        const response = await fetch("/api/delete", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: documentToDelete.url }),
        })

        if (!response.ok) {
          console.error("Failed to delete file from blob storage")
        }
      } catch (error) {
        console.error("Error deleting file:", error)
      }
    }

    // Update metadata in Blob storage
    if (documentToDelete.siteId) {
      const metadata = await fetchSiteMetadata(documentToDelete.siteId)
      const standardKey = documentToDelete.standardId as '8' | '10' | '11' | '12'
      const evidenceIndicators = metadata.standards[standardKey]
      
      const evidenceIndex = evidenceIndicators.findIndex((ei: any) => ei.id === documentToDelete.evidenceId)

      if (evidenceIndex !== -1) {
        evidenceIndicators[evidenceIndex].documents = evidenceIndicators[evidenceIndex].documents.filter(
          (d: any) => d.id !== documentToDelete.id,
        )
        
        // Save updated metadata back to Blob
        await saveSiteMetadata(documentToDelete.siteId, metadata.standards)
      }
    }

    const updatedDocuments = documents.filter((doc) => doc.id !== documentToDelete.id)
    setDocuments(updatedDocuments)

    setDeleteDialogOpen(false)
    setDocumentToDelete(null)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FileText className="w-4 h-4" />
      case "excel":
        return <FileSpreadsheet className="w-4 h-4" />
      case "link":
        return <Link className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "N/A"
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB"
    return (bytes / (1024 * 1024)).toFixed(2) + " MB"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#152456] via-[#152456] to-[#59b7df] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Document Management</h1>
            <p className="text-[#59b7df] mt-1">APEx Accreditation - All Sites</p>
          </div>
          <Button asChild variant="outline" className="bg-white hover:bg-[#dfe1df]">
            <a href="/">Back to Sites</a>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#152456]">{documents.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">PDF Files</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#152456]">
                {documents.filter((d) => d.type === "pdf").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Excel Files</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#152456]">
                {documents.filter((d) => d.type === "excel").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#152456]">{allTags.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle className="text-[#152456]">Filters</CardTitle>
            <CardDescription>Search and filter documents by site, standard, tag, or keyword</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, code, or tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger>
                  <SelectValue placeholder="All Sites" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sites</SelectItem>
                  {sites.map((site) => (
                    <SelectItem key={site.id} value={site.id}>
                      {site.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedStandard} onValueChange={setSelectedStandard}>
                <SelectTrigger>
                  <SelectValue placeholder="All Standards" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Standards</SelectItem>
                  <SelectItem value="8">Standard 8 - Radiation Safety</SelectItem>
                  <SelectItem value="10">Standard 10 - Facility and Equipment</SelectItem>
                  <SelectItem value="11">Standard 11 - Information Management</SelectItem>
                  <SelectItem value="12">Standard 12 - Quality Management</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedTag} onValueChange={setSelectedTag}>
                <SelectTrigger>
                  <SelectValue placeholder="All Tags" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tags</SelectItem>
                  {allTags.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Documents Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-[#152456]">Documents ({filteredDocuments.length})</CardTitle>
            <CardDescription>All uploaded documents with their metadata and tags</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading documents...</div>
            ) : filteredDocuments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {documents.length === 0 ? "No documents uploaded yet" : "No documents match your filters"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Site</TableHead>
                      <TableHead>Standard</TableHead>
                      <TableHead>Evidence Code</TableHead>
                      <TableHead>Tags</TableHead>
                      <TableHead>Upload Date</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDocuments.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTypeIcon(doc.type)}
                            <span className="text-xs text-muted-foreground uppercase">{doc.type}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium max-w-xs truncate">{doc.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-[#59b7df]" />
                            <span className="text-xs">{doc.siteName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-[#152456] text-white border-[#152456]">
                            {doc.standardId}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{doc.evidenceCode}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {doc.tags.length === 0 ? (
                              <span className="text-xs text-muted-foreground">No tags</span>
                            ) : (
                              doc.tags.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{doc.uploadedDate}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatFileSize(doc.size)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleManageTags(doc)}
                              className="h-8 w-8 p-0"
                            >
                              <Tag className="h-4 w-4" />
                            </Button>
                            {doc.url && (
                              <Button variant="ghost" size="sm" asChild className="h-8 w-8 p-0">
                                <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteDocument(doc)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tag Management Dialog */}
      {selectedDocument && (
        <TagDialog
          open={tagDialogOpen}
          onOpenChange={setTagDialogOpen}
          document={selectedDocument}
          allTags={allTags}
          onUpdateTags={handleUpdateTags}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{documentToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
