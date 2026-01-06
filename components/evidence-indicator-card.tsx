"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FileText, Upload, ExternalLink, CheckCircle2, AlertCircle, FileSpreadsheet, Trash2, Loader2 } from 'lucide-react'
import { UploadDialog } from "./upload-dialog"
import { LocalLinkDialog } from "./local-link-dialog"
import type { EvidenceIndicator, Document } from "./document-dashboard"

interface EvidenceIndicatorCardProps {
  evidenceIndicator: EvidenceIndicator
  onDocumentAdd: (document: Document | Document[]) => void
  onDocumentRemove: (docId: string, docUrl?: string) => void
  onNotApplicableToggle?: (notApplicable: boolean) => void
  standardId: string
  siteId?: string
}

export function EvidenceIndicatorCard({
  evidenceIndicator,
  onDocumentAdd,
  onDocumentRemove,
  onNotApplicableToggle,
  standardId,
  siteId,
}: EvidenceIndicatorCardProps) {
  const [showUpload, setShowUpload] = useState(false)
  const [showLocalLink, setShowLocalLink] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const isBrachyRelated = evidenceIndicator.id.startsWith('12.2.') || 
                          evidenceIndicator.id === '12.4.4' // Proton therapy

  const getStatusColor = () => {
    if (evidenceIndicator.notApplicable) return "bg-gray-100 text-gray-600"
    if (evidenceIndicator.documents.length === 0) return "bg-red-100 text-red-800"
    return "bg-green-100 text-green-800"
  }

  const getStatusIcon = () => {
    if (evidenceIndicator.notApplicable) {
      return <AlertCircle className="w-4 h-4" />
    }
    if (evidenceIndicator.documents.length === 0) {
      return <AlertCircle className="w-4 h-4" />
    }
    return <CheckCircle2 className="w-4 h-4" />
  }

  const getStatusText = () => {
    if (evidenceIndicator.notApplicable) return "N/A"
    if (evidenceIndicator.documents.length === 0) return "Missing"
    return "Complete"
  }

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Are you sure you want to delete "${doc.name}"?`)) {
      return
    }

    setDeletingId(doc.id)

    try {
      if (doc.url && doc.url.includes("blob.vercel-storage.com")) {
        const response = await fetch("/api/delete", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url: doc.url }),
        })

        if (!response.ok) {
          throw new Error("Failed to delete file from storage")
        }
      }

      onDocumentRemove(doc.id, doc.url)
    } catch (error) {
      console.error("[v0] Delete error:", error)
      alert("Failed to delete document. Please try again.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <Card className={`hover:shadow-md transition-shadow ${evidenceIndicator.notApplicable ? 'opacity-50' : ''}`}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge variant="outline" className="bg-[#152456] text-white border-none">
                  {evidenceIndicator.code}
                </Badge>
                {evidenceIndicator.required && (
                  <Badge variant="outline" className="bg-[#e53e30] text-white border-none">
                    Required
                  </Badge>
                )}
                {evidenceIndicator.reportCount && (
                  <Badge variant="outline" className="bg-[#8e9089] text-white border-none">
                    {evidenceIndicator.reportCount}
                  </Badge>
                )}
                <div
                  className={`ml-auto flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}
                >
                  {getStatusIcon()}
                  {getStatusText()}
                </div>
              </div>
              
              {isBrachyRelated && siteId && onNotApplicableToggle && (
                <div className="flex items-center gap-2 mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <Checkbox
                    id={`na-${evidenceIndicator.id}`}
                    checked={evidenceIndicator.notApplicable || false}
                    onCheckedChange={(checked) => onNotApplicableToggle(!!checked)}
                    className="border-[#152456] data-[state=checked]:bg-[#152456]"
                  />
                  <label
                    htmlFor={`na-${evidenceIndicator.id}`}
                    className="text-sm font-medium text-[#152456] cursor-pointer select-none"
                  >
                    Mark as Not Applicable (site does not offer this treatment modality)
                  </label>
                </div>
              )}
              
              <CardTitle className="text-lg text-[#152456]">{evidenceIndicator.title}</CardTitle>
              <CardDescription className="mt-2">{evidenceIndicator.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className={`space-y-3 ${evidenceIndicator.notApplicable ? 'pointer-events-none' : ''}`}>
            {evidenceIndicator.documents.length > 0 && (
              <div className="space-y-2">
                {evidenceIndicator.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-[#dfe1df]/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      {doc.type === "pdf" && <FileText className="w-5 h-5 text-[#152456]" />}
                      {doc.type === "excel" && <FileSpreadsheet className="w-5 h-5 text-[#152456]" />}
                      {doc.type === "link" && <ExternalLink className="w-5 h-5 text-[#152456]" />}
                      <div>
                        <p className="font-medium text-sm">{doc.name}</p>
                        {doc.uploadedDate && (
                          <p className="text-xs text-muted-foreground">Uploaded: {doc.uploadedDate}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {doc.url && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={doc.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(doc)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        disabled={deletingId === doc.id}
                      >
                        {deletingId === doc.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button 
                onClick={() => setShowUpload(true)} 
                className="flex-1 bg-[#59b7df] hover:bg-[#152456] text-white"
              >
                <Upload className="w-4 h-4 mr-2" />
                Add Document
              </Button>
              <Button 
                onClick={() => setShowLocalLink(true)} 
                variant="outline"
                className="flex-1 border-[#152456] text-[#152456] hover:bg-[#152456] hover:text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Link Local File
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <UploadDialog
        open={showUpload}
        onOpenChange={setShowUpload}
        onAdd={onDocumentAdd}
        evidenceIndicator={evidenceIndicator}
        standardId={standardId}
        siteId={siteId}
      />

      <LocalLinkDialog
        open={showLocalLink}
        onOpenChange={setShowLocalLink}
        onAdd={onDocumentAdd}
        evidenceIndicator={evidenceIndicator}
      />
    </>
  )
}
