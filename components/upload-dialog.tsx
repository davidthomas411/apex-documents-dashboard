"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { FileText, Link, FileSpreadsheet, Loader2, Upload, X } from 'lucide-react'
import type { Document, EvidenceIndicator } from "./document-dashboard"

interface UploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (document: Document | Document[]) => void // Support both single and batch adds
  evidenceIndicator: EvidenceIndicator
  standardId: string
  siteId?: string
}

export function UploadDialog({ open, onOpenChange, onAdd, evidenceIndicator, standardId, siteId }: UploadDialogProps) {
  const [documentType, setDocumentType] = useState<"pdf" | "excel" | "link">("pdf")
  const [documentName, setDocumentName] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<{fileName: string, status: 'uploading' | 'complete' | 'error'}[]>([])

  const handleSubmit = async () => {
    if (!documentName && documentType === "link") {
      setError("Please enter a document name")
      return
    }

    if (documentType === "link" && !documentUrl) {
      setError("Please enter a document URL")
      return
    }

    if (documentType !== "link" && files.length > 0) {
      setIsUploading(true)
      setError(null)
      setUploadProgress(files.map(f => ({ fileName: f.name, status: 'uploading' })))

      try {
        const uploadPromises = files.map(async (file, index) => {
          const formData = new FormData()
          formData.append("file", file)
          formData.append("standardId", standardId)
          formData.append("evidenceId", evidenceIndicator.id)
          if (siteId) {
            formData.append("siteId", siteId)
          }

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          })

          const data = await response.json()

          if (!response.ok) {
            setUploadProgress(prev => prev.map((p, i) => 
              i === index ? { ...p, status: 'error' } : p
            ))
            throw new Error(data.details || data.error || "Upload failed")
          }

          if (!data.url || !data.filename) {
            throw new Error("Invalid response from server")
          }

          setUploadProgress(prev => prev.map((p, i) => 
            i === index ? { ...p, status: 'complete' } : p
          ))

          return {
            id: `${Date.now()}-${index}`,
            name: data.filename,
            type: documentType,
            url: data.url,
            uploadedDate: new Date(data.uploadedAt).toLocaleDateString(),
            status: "complete" as const,
            tags: [],
            size: file.size,
          }
        })

        const uploadedDocuments = await Promise.all(uploadPromises)
        
        console.log("[v0] Adding", uploadedDocuments.length, "documents")
        onAdd(uploadedDocuments)

        setDocumentName("")
        setDocumentUrl("")
        setFiles([])
        setError(null)
        setUploadProgress([])
        onOpenChange(false)
      } catch (err) {
        console.error("[v0] Upload error:", err)
        const errorMessage = err instanceof Error ? err.message : "Failed to upload file. Please try again."
        setError(errorMessage)
      } finally {
        setIsUploading(false)
      }
    } else {
      const newDocument: Document = {
        id: Date.now().toString(),
        name: documentName,
        type: documentType,
        url: documentUrl || undefined,
        uploadedDate: new Date().toLocaleDateString(),
        status: "complete",
        tags: [],
      }

      onAdd(newDocument)

      setDocumentName("")
      setDocumentUrl("")
      setFiles([])
      setError(null)
      onOpenChange(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length > 0) {
      setFiles(prev => [...prev, ...selectedFiles])
      setError(null)
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files || [])
    
    const validFiles = droppedFiles.filter(file => {
      const isPDF = file.type === "application/pdf"
      const isExcel =
        file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        file.type === "application/vnd.ms-excel"

      if (documentType === "pdf" && !isPDF) {
        setError(`${file.name} is not a PDF file`)
        return false
      }

      if (documentType === "excel" && !isExcel) {
        setError(`${file.name} is not an Excel file`)
        return false
      }

      return true
    })

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles])
      setError(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="text-[#152456]">Add Document</DialogTitle>
          <DialogDescription>
            {evidenceIndicator.code} - {evidenceIndicator.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Document Type</Label>
            <RadioGroup value={documentType} onValueChange={(value: any) => setDocumentType(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="w-4 h-4" />
                  PDF File
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="excel" />
                <Label htmlFor="excel" className="flex items-center gap-2 cursor-pointer">
                  <FileSpreadsheet className="w-4 h-4" />
                  Excel File
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="link" id="link" />
                <Label htmlFor="link" className="flex items-center gap-2 cursor-pointer">
                  <Link className="w-4 h-4" />
                  External Link
                </Label>
              </div>
            </RadioGroup>
          </div>

          {documentType !== "link" ? (
            <div className="space-y-2">
              <Label htmlFor="file">Upload Files</Label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  relative border-2 border-dashed rounded-lg p-8 text-center transition-colors
                  ${isDragging ? "border-[#59b7df] bg-[#59b7df]/10" : "border-[#8e9089] bg-[#dfe1df]/20"}
                  ${isUploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-[#59b7df] hover:bg-[#dfe1df]/30"}
                `}
              >
                <input
                  id="file"
                  type="file"
                  accept={documentType === "pdf" ? ".pdf" : ".xlsx,.xls"}
                  onChange={handleFileChange}
                  disabled={isUploading}
                  multiple
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-2 pointer-events-none">
                  <Upload className="w-8 h-8 text-[#59b7df]" />
                  <div>
                    <p className="text-sm font-medium text-[#152456]">
                      {isDragging ? "Drop files here" : "Drag and drop or click to browse"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {documentType === "pdf" ? "PDF files only" : "Excel files (.xlsx, .xls)"}
                    </p>
                    <p className="text-xs text-muted-foreground">Multiple files supported</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Files will be securely stored in Vercel Blob storage.</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Document Name</Label>
                <Input
                  id="name"
                  value={documentName}
                  onChange={(e) => setDocumentName(e.target.value)}
                  placeholder="e.g., Monthly QA Report - January 2025"
                  disabled={isUploading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">Document URL</Label>
                <Input
                  id="url"
                  type="url"
                  value={documentUrl}
                  onChange={(e) => setDocumentUrl(e.target.value)}
                  placeholder="https://..."
                  disabled={isUploading}
                />
              </div>
            </>
          )}

          {files.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-[#dfe1df]/30 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                    {uploadProgress[index] && (
                      <p className={`text-xs ${
                        uploadProgress[index].status === 'complete' ? 'text-green-600' : 
                        uploadProgress[index].status === 'error' ? 'text-red-600' : 
                        'text-[#59b7df]'
                      }`}>
                        {uploadProgress[index].status === 'complete' ? '✓ Uploaded' : 
                         uploadProgress[index].status === 'error' ? '✗ Failed' : 
                         'Uploading...'}
                      </p>
                    )}
                  </div>
                  {!isUploading && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="ml-2 h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-[#59b7df] hover:bg-[#152456] text-white"
            disabled={isUploading || (documentType !== "link" && files.length === 0)}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading {files.length} file{files.length > 1 ? 's' : ''}...
              </>
            ) : (
              `Add ${files.length > 0 ? files.length : ''} Document${files.length > 1 ? 's' : ''}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
