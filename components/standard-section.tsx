"use client"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EvidenceIndicatorCard } from "./evidence-indicator-card"
import type { EvidenceIndicator } from "./document-dashboard"

interface StandardSectionProps {
  title: string
  description: string
  evidenceIndicators: EvidenceIndicator[]
  onUpdate: (data: EvidenceIndicator[]) => void
  standardId: string
  siteId?: string
}

export function StandardSection({
  title,
  description,
  evidenceIndicators,
  onUpdate,
  standardId,
  siteId,
}: StandardSectionProps) {
  const handleDocumentAdd = (eiId: string, document: any) => {
    const updated = evidenceIndicators.map((ei) => {
      if (ei.id === eiId) {
        const newDocuments = Array.isArray(document) ? document : [document]
        return { ...ei, documents: [...ei.documents, ...newDocuments] }
      }
      return ei
    })
    onUpdate(updated)
  }

  const handleDocumentRemove = (eiId: string, docId: string) => {
    const updated = evidenceIndicators.map((ei) => {
      if (ei.id === eiId) {
        return { ...ei, documents: ei.documents.filter((d) => d.id !== docId) }
      }
      return ei
    })
    onUpdate(updated)
  }

  const handleNotApplicableToggle = (eiId: string, notApplicable: boolean) => {
    const updated = evidenceIndicators.map((ei) => {
      if (ei.id === eiId) {
        return { ...ei, notApplicable }
      }
      return ei
    })
    onUpdate(updated)
  }

  return (
    <div className="space-y-6">
      <Card className="border-l-4 border-l-[#59b7df]">
        <CardHeader>
          <CardTitle className="text-2xl text-[#152456]">{title}</CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4">
        {evidenceIndicators.map((ei) => (
          <EvidenceIndicatorCard
            key={ei.id}
            evidenceIndicator={ei}
            onDocumentAdd={(doc) => handleDocumentAdd(ei.id, doc)}
            onDocumentRemove={(docId) => handleDocumentRemove(ei.id, docId)}
            onNotApplicableToggle={(notApplicable) => handleNotApplicableToggle(ei.id, notApplicable)}
            standardId={standardId}
            siteId={siteId}
          />
        ))}
      </div>
    </div>
  )
}
