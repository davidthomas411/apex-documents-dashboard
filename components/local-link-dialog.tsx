"use client"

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
import { FileText, FileSpreadsheet, Folder } from 'lucide-react'
import type { Document, EvidenceIndicator } from "./document-dashboard"

interface LocalLinkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (document: Document) => void
  evidenceIndicator: EvidenceIndicator
}

export function LocalLinkDialog({ 
  open, 
  onOpenChange, 
  onAdd, 
  evidenceIndicator 
}: LocalLinkDialogProps) {
  const [documentType, setDocumentType] = useState<"pdf" | "excel">("pdf")
  const [documentName, setDocumentName] = useState("")
  const [localPath, setLocalPath] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = () => {
    if (!documentName.trim()) {
      setError("Please enter a document name")
      return
    }

    if (!localPath.trim()) {
      setError("Please enter the file location")
      return
    }

    const newDocument: Document = {
      id: Date.now().toString(),
      name: documentName,
      type: documentType,
      url: undefined, // No URL for local files
      uploadedDate: new Date().toLocaleDateString(),
      status: "complete",
      tags: ["local-file"],
    }

    onAdd(newDocument)

    // Reset form
    setDocumentName("")
    setLocalPath("")
    setError(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="text-[#152456]">Link to Local File</DialogTitle>
          <DialogDescription>
            {evidenceIndicator.code} - {evidenceIndicator.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex gap-2">
              <Folder className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Local File Reference</p>
                <p className="text-xs text-blue-700 mt-1">
                  This creates a reference to a file on your local computer or network drive. 
                  The file will NOT be uploaded to the cloud.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>File Type</Label>
            <RadioGroup value={documentType} onValueChange={(value: any) => setDocumentType(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="local-pdf" />
                <Label htmlFor="local-pdf" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="w-4 h-4" />
                  PDF File
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="local-excel" />
                <Label htmlFor="local-excel" className="flex items-center gap-2 cursor-pointer">
                  <FileSpreadsheet className="w-4 h-4" />
                  Excel File
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="local-name">Document Name</Label>
            <Input
              id="local-name"
              value={documentName}
              onChange={(e) => {
                setDocumentName(e.target.value)
                setError(null)
              }}
              placeholder="e.g., Annual QA Report - 2024"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="local-path">File Location (for your reference)</Label>
            <Input
              id="local-path"
              value={localPath}
              onChange={(e) => {
                setLocalPath(e.target.value)
                setError(null)
              }}
              placeholder="e.g., C:\Documents\QA Reports\2024\annual-qa.pdf or Network Drive/Physics/QA"
            />
            <p className="text-xs text-muted-foreground">
              Enter the file path or location description to help you find this file later.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-[#152456] hover:bg-[#152456]/90 text-white"
          >
            Add Reference
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
