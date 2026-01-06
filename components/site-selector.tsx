"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, ChevronRight, FileText, Clock, CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchSiteMetadata, type SiteMetadata } from '@/lib/metadata-storage'

// Site data with geographic positioning based on the map markers
const sites = [
  {
    id: "einstein-montgomery",
    name: "Einstein Medical Center Montgomery",
    location: "Montgomery",
    position: { top: "8%", left: "25%" },
  },
  {
    id: "abington",
    name: "Jefferson Abington Hospital",
    location: "Abington",
    position: { top: "18%", left: "52%" },
  },
  {
    id: "torresdale",
    name: "Jefferson Torresdale Hospital",
    location: "Northeast Philadelphia",
    position: { top: "25%", left: "73%" },
  },
  {
    id: "einstein-philadelphia",
    name: "Einstein Medical Center Philadelphia",
    location: "North Philadelphia",
    position: { top: "38%", left: "48%" },
  },
  {
    id: "center-city",
    name: "Thomas Jefferson University Hospital",
    location: "Center City",
    position: { top: "58%", left: "44%" },
  },
  {
    id: "cherry-hill",
    name: "Jefferson Cherry Hill",
    location: "Cherry Hill, NJ",
    position: { top: "62%", left: "69%" },
  },
  {
    id: "washington-township",
    name: "Jefferson Washington Township",
    location: "Washington Township, NJ",
    position: { top: "82%", left: "58%" },
  },
]

interface SiteStats {
  totalDocs: number
  lastUpdated: string
  completion: number
}

export function SiteSelector() {
  const [siteStats, setSiteStats] = useState<Record<string, SiteStats>>({})

  useEffect(() => {
    async function loadStats() {
      const stats: Record<string, SiteStats> = {}
      for (const site of sites) {
        try {
          const metadata = await fetchSiteMetadata(site.id)
          const allIndicators = [
            ...metadata.standards['8'],
            ...metadata.standards['10'],
            ...metadata.standards['11'],
            ...metadata.standards['12']
          ]
          const totalDocs = allIndicators.reduce((sum, ei) => sum + ei.documents.length, 0)
          const completeIndicators = allIndicators.filter(ei => 
            ei.notApplicable || ei.documents.some(d => d.status === 'complete')
          ).length
          const completion = allIndicators.length > 0 
            ? Math.round((completeIndicators / allIndicators.length) * 100) 
            : 0
          
          stats[site.id] = {
            totalDocs,
            lastUpdated: metadata.lastUpdated || 'Never',
            completion
          }
        } catch (error) {
          stats[site.id] = { totalDocs: 0, lastUpdated: 'Never', completion: 0 }
        }
      }
      setSiteStats(stats)
    }
    loadStats()
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-[#152456] to-[#1e3472] text-white shadow-xl border-b border-[#59b7df]/20">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img src="/Blue-TJU_logo.jpg" alt="Thomas Jefferson University" className="h-14 w-auto" />
              <div>
                <h1 className="text-2xl font-bold text-white">APEx Accreditation Dashboard</h1>
                <p className="text-[#59b7df] text-sm">Radiation Oncology Department - Physics Documentation Repository</p>
              </div>
            </div>
            <Button
              asChild
              variant="outline"
              className="border-[#59b7df] text-white hover:bg-[#59b7df] hover:text-[#152456] bg-transparent transition-all"
            >
              <a href="/admin">Admin Dashboard</a>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 relative min-h-[calc(100vh-180px)]">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/Maps.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#152456]/60 via-[#152456]/40 to-[#59b7df]/30" />
        
        {sites.map((site) => {
          const stats = siteStats[site.id] || { totalDocs: 0, lastUpdated: 'Loading...', completion: 0 }
          
          return (
            <div
              key={site.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
              style={{
                top: site.position.top,
                left: site.position.left,
              }}
            >
              <Card className="w-72 bg-white/95 backdrop-blur-lg shadow-2xl border border-[#59b7df]/30 hover:shadow-[0_20px_60px_rgba(89,183,223,0.4)] hover:scale-105 hover:border-[#59b7df] transition-all duration-300">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-[#152456] to-[#59b7df] rounded-lg">
                        <Building2 className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#152456] text-base leading-tight">{site.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{site.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4 pb-4 border-b border-border/50">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <FileText className="w-4 h-4 text-[#59b7df]" />
                        <span>Documents</span>
                      </div>
                      <span className="font-semibold text-[#152456]">{stats.totalDocs}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-[#59b7df]" />
                        <span>Completion</span>
                      </div>
                      <span className="font-semibold text-[#152456]">{stats.completion}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4 text-[#59b7df]" />
                        <span>Last Updated</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {stats.lastUpdated === 'Never' ? 'Never' : new Date(stats.lastUpdated).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <Button 
                    asChild 
                    className="w-full bg-gradient-to-r from-[#152456] to-[#1e3472] text-white hover:from-[#59b7df] hover:to-[#4a9fc4] transition-all shadow-md"
                  >
                    <a href={`/site/${site.id}`} className="flex items-center justify-between">
                      <span>Open Dashboard</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          )
        })}
      </div>

      <footer className="bg-gradient-to-r from-[#152456] to-[#1e3472] text-white py-6 border-t border-[#59b7df]/20">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="text-[#59b7df] font-medium">Thomas Jefferson University</p>
              <p className="text-white/70 text-xs mt-1">Radiation Oncology Department</p>
            </div>
            <div className="text-right">
              <p className="text-white/70 text-xs">APEx Accreditation System v2.0</p>
              <p className="text-white/50 text-xs mt-1">For support, contact Physics Administration</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
