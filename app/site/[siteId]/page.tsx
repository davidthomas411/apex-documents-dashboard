import { DocumentDashboard } from "@/components/document-dashboard"

export default function SitePage({ params }: { params: { siteId: string } }) {
  const siteNames: Record<string, string> = {
    abington: "Jefferson Abington Hospital",
    "center-city": "Thomas Jefferson University Hospital",
    "cherry-hill": "Jefferson Cherry Hill",
    "einstein-montgomery": "Einstein Medical Center Montgomery",
    "einstein-philadelphia": "Einstein Medical Center Philadelphia",
    torresdale: "Jefferson Torresdale Hospital",
    "washington-township": "Jefferson Washington Township",
  }

  const siteName = siteNames[params.siteId] || params.siteId

  return (
    <main className="min-h-screen bg-background">
      <DocumentDashboard siteId={params.siteId} siteName={siteName} />
    </main>
  )
}
