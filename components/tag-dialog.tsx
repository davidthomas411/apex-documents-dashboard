"use client"

import { useState, useEffect } from "react"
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
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"

interface TagDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  document: {
    id: string
    name: string
    tags: string[]
  }
  allTags: string[]
  onUpdateTags: (docId: string, tags: string[]) => void
}

export function TagDialog({ open, onOpenChange, document, allTags, onUpdateTags }: TagDialogProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>(document.tags)
  const [newTag, setNewTag] = useState("")

  useEffect(() => {
    setSelectedTags(document.tags)
  }, [document.tags])

  const handleAddTag = (tag: string) => {
    if (tag && !selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag])
    }
    setNewTag("")
  }

  const handleRemoveTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag))
  }

  const handleSave = () => {
    onUpdateTags(document.id, selectedTags)
    onOpenChange(false)
  }

  const suggestedTags = [
    "Annual",
    "Monthly",
    "Daily",
    "Commissioning",
    "QA",
    "Calibration",
    "Safety",
    "Shielding",
    "External Validation",
    "Source Exchange",
    "End-to-End",
    "Linac",
    "HDR",
    "LDR",
    "CT Sim",
    "TPS",
  ]

  const availableSuggestedTags = suggestedTags.filter((tag) => !selectedTags.includes(tag))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="text-[#152456]">Manage Tags</DialogTitle>
          <DialogDescription className="truncate">{document.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Tags */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Current Tags</label>
            <div className="flex flex-wrap gap-2 min-h-[40px] p-3 border rounded-lg bg-muted/30">
              {selectedTags.length === 0 ? (
                <span className="text-sm text-muted-foreground">No tags selected</span>
              ) : (
                selectedTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:bg-muted-foreground/20 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
          </div>

          {/* Add Custom Tag */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Add Custom Tag</label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Enter tag name..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddTag(newTag)
                  }
                }}
              />
              <Button
                type="button"
                onClick={() => handleAddTag(newTag)}
                disabled={!newTag || selectedTags.includes(newTag)}
                className="bg-[#59b7df] hover:bg-[#152456]"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Suggested Tags */}
          {availableSuggestedTags.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Suggested Tags</label>
              <div className="flex flex-wrap gap-2">
                {availableSuggestedTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="cursor-pointer hover:bg-[#59b7df] hover:text-white hover:border-[#59b7df] transition-colors"
                    onClick={() => handleAddTag(tag)}
                  >
                    {tag}
                    <Plus className="h-3 w-3 ml-1" />
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Existing Tags from Other Documents */}
          {allTags.filter((tag) => !selectedTags.includes(tag) && !suggestedTags.includes(tag)).length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Existing Tags</label>
              <div className="flex flex-wrap gap-2 max-h-[100px] overflow-y-auto p-2 border rounded-lg">
                {allTags
                  .filter((tag) => !selectedTags.includes(tag) && !suggestedTags.includes(tag))
                  .map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="cursor-pointer hover:bg-[#59b7df] hover:text-white hover:border-[#59b7df] transition-colors"
                      onClick={() => handleAddTag(tag)}
                    >
                      {tag}
                      <Plus className="h-3 w-3 ml-1" />
                    </Badge>
                  ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-[#59b7df] hover:bg-[#152456] text-white">
            Save Tags
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
