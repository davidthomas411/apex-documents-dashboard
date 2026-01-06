"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Settings, ArrowLeft } from 'lucide-react'
import { StandardSection } from "./standard-section"
import Link from "next/link"
import { fetchSiteMetadata, saveSiteMetadata, type EvidenceIndicator } from "@/lib/metadata-storage"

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

const standard8Data: EvidenceIndicator[] = [
  {
    id: "8.2.1",
    code: "8.2.1",
    title: "Personnel Radiation Monitoring",
    description:
      "Radiation exposure monitoring documentation for all practice staff working with radiation equipment within the last 12 months.",
    required: true,
    documents: [],
  },
  {
    id: "8.3",
    code: "8.3.1-6",
    title: "Radiation Safety",
    description:
      "Processes for safe receipt, labeling, inventory, storage, treatment delivery, disposal, and release of radioactive materials.",
    required: true,
    documents: [],
  },
  {
    id: "8.4",
    code: "8.4.1-3",
    title: "Patient-related Radiation Surveys",
    description:
      "Pre/post treatment surveys on patient and room using calibrated survey meters for brachytherapy and radiopharmaceuticals.",
    required: false,
    documents: [],
  },
]

const standard10Data: EvidenceIndicator[] = [
  {
    id: "10.1",
    code: "10.1.1-3",
    title: "Facility Radiation Shielding",
    description:
      "Shielding calculations by QMP, annual workload verification, and radiation surveys for each radiation area.",
    required: true,
    documents: [],
  },
]

const standard11Data: EvidenceIndicator[] = [
  {
    id: "11.2.1",
    code: "11.2.1",
    title: "TPS Commissioning",
    description: "Commissioning of TPS before clinical use and re-commissioning as necessary.",
    required: true,
    documents: [],
  },
  {
    id: "11.2.2",
    code: "11.2.2",
    title: "Beam Models and TPS Validation",
    description: "Validation of beam models and TPS parameters following service/upgrades.",
    required: true,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "11.2.3",
    code: "11.2.3",
    title: "Ongoing TPS QA",
    description: "Ongoing quality assurance of treatment planning systems.",
    required: true,
    reportCount: "2 reports",
    documents: [],
  },
]

const standard12Data: EvidenceIndicator[] = [
  {
    id: "12.1.1",
    code: "12.1.1",
    title: "Linac Daily QA",
    description: "Daily QA checks for linear accelerators following AAPM guidance.",
    required: true,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.1.2",
    code: "12.1.2",
    title: "Linac Monthly QA",
    description: "Monthly QA checks for linear accelerators.",
    required: true,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.1.3",
    code: "12.1.3",
    title: "Linac Annual QA",
    description: "Annual QA checks for linear accelerators.",
    required: true,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.2.1",
    code: "12.2.1",
    title: "HDR Day-of-Treatment QA",
    description: "Day of treatment QA for HDR equipment.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.2",
    code: "12.2.2",
    title: "HDR Source Exchange QA",
    description: "Source exchange QA for HDR equipment.",
    required: false,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.2.3",
    code: "12.2.3",
    title: "HDR Annual QA",
    description: "Annual QA for HDR equipment.",
    required: false,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.2.4",
    code: "12.2.4",
    title: "LDR Day-of-Treatment QA",
    description: "Day of treatment QA for LDR equipment.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.5",
    code: "12.2.5",
    title: "IORT Day-of-Treatment QA",
    description: "Day of treatment QA for IORT equipment.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.6",
    code: "12.2.6",
    title: "IORT Monthly QA",
    description: "Monthly QA for IORT equipment.",
    required: false,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.2.7",
    code: "12.2.7",
    title: "IORT Annual QA",
    description: "Annual QA for IORT equipment.",
    required: false,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.2.8",
    code: "12.2.8",
    title: "Radiopharmaceutical Day-of-Treatment QA",
    description: "Day of treatment QA for radiopharmaceutical therapy.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.9",
    code: "12.2.9",
    title: "Microspheres Day-of-Treatment QA",
    description: "Day of treatment QA for microsphere therapy.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.10",
    code: "12.2.10",
    title: "Hyperthermia Day-of-Treatment QA",
    description: "Day of treatment QA for hyperthermia equipment.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.11",
    code: "12.2.11",
    title: "Superficial Daily QA",
    description: "Daily QA for superficial equipment.",
    required: false,
    reportCount: "5 reports",
    documents: [],
  },
  {
    id: "12.2.12",
    code: "12.2.12",
    title: "Superficial Monthly QA",
    description: "Monthly QA for superficial equipment.",
    required: false,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.2.13",
    code: "12.2.13",
    title: "Superficial Annual QA",
    description: "Annual QA for superficial equipment.",
    required: false,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.3.1",
    code: "12.3.1",
    title: "Simulation Daily QA",
    description: "Daily QA checks for simulation equipment including CT.",
    required: true,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.3.2",
    code: "12.3.2",
    title: "Simulation Monthly QA",
    description: "Monthly QA checks for simulation equipment.",
    required: true,
    reportCount: "3 reports",
    documents: [],
  },
  {
    id: "12.3.3",
    code: "12.3.3",
    title: "Simulation Annual QA",
    description: "Annual QA checks for simulation equipment.",
    required: true,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.4.1",
    code: "12.4.1",
    title: "External Output Verification - New Equipment",
    description: "External validation before clinical use of new equipment.",
    required: true,
    documents: [],
  },
  {
    id: "12.4.2",
    code: "12.4.2",
    title: "External Output Verification - Photons",
    description: "Annual external validation for photon treatment modalities for each machine.",
    required: true,
    documents: [],
  },
  {
    id: "12.4.3",
    code: "12.4.3",
    title: "External Output Verification - Electrons",
    description: "Biennial external validation for electron treatment modalities for each machine.",
    required: true,
    documents: [],
  },
  {
    id: "12.4.4",
    code: "12.4.4",
    title: "External Output Verification - Protons",
    description: "Annual external validation for proton treatment modalities for each gantry.",
    required: false,
    documents: [],
  },
  {
    id: "12.5.1",
    code: "12.5.1",
    title: "Acceptance Testing",
    description: "Acceptance testing for all new equipment.",
    required: true,
    documents: [],
  },
  {
    id: "12.5.2",
    code: "12.5.2",
    title: "Clinical Commissioning",
    description: "Commissioning of all new equipment (linac) before clinical use and re-commissioning as necessary.",
    required: true,
    documents: [],
  },
  {
    id: "12.5.3",
    code: "12.5.3",
    title: "QA Measurement Equipment Calibration",
    description: "Annual QA and calibration of all QA measurement equipment.",
    required: true,
    documents: [],
  },
  {
    id: "12.5.4",
    code: "12.5.4",
    title: "End-to-End Testing",
    description: "End-to-end dosimetric system testing (simulation to delivery).",
    required: true,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.5.5",
    code: "12.5.5",
    title: "Preventative Maintenance",
    description: "Documentation of routine preventative maintenance inspections (PMI program).",
    required: true,
    reportCount: "2 reports",
    documents: [],
  },
  {
    id: "12.5.6",
    code: "12.5.6",
    title: "Secondary Check Programs QA",
    description: "Routine QA of secondary check programs.",
    required: false,
    documents: [],
  },
]

export function DocumentDashboard({ siteId, siteName }: { siteId?: string; siteName?: string }) {
  const [standard8, setStandard8] = useState<EvidenceIndicator[]>([])
  const [standard10, setStandard10] = useState<EvidenceIndicator[]>([])
  const [standard11, setStandard11] = useState<EvidenceIndicator[]>([])
  const [standard12, setStandard12] = useState<EvidenceIndicator[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      if (!siteId) {
        setStandard8(standard8Data)
        setStandard10(standard10Data)
        setStandard11(standard11Data)
        setStandard12(standard12Data)
        setIsLoading(false)
        return
      }

      const cacheKey = `site-metadata-${siteId}`
      const cached = sessionStorage.getItem(cacheKey)
      
      if (cached) {
        try {
          const metadata = JSON.parse(cached)
          setStandard8(metadata.standards['8'].length > 0 ? metadata.standards['8'] : standard8Data)
          setStandard10(metadata.standards['10'].length > 0 ? metadata.standards['10'] : standard10Data)
          setStandard11(metadata.standards['11'].length > 0 ? metadata.standards['11'] : standard11Data)
          setStandard12(metadata.standards['12'].length > 0 ? metadata.standards['12'] : standard12Data)
          setIsLoading(false)
          return
        } catch (e) {
          // If cache is corrupted, continue to fetch
        }
      }

      const metadata = await fetchSiteMetadata(siteId)
      
      sessionStorage.setItem(cacheKey, JSON.stringify(metadata))
      
      setStandard8(metadata.standards['8'].length > 0 ? metadata.standards['8'] : standard8Data)
      setStandard10(metadata.standards['10'].length > 0 ? metadata.standards['10'] : standard10Data)
      setStandard11(metadata.standards['11'].length > 0 ? metadata.standards['11'] : standard11Data)
      setStandard12(metadata.standards['12'].length > 0 ? metadata.standards['12'] : standard12Data)
      setIsLoading(false)
    }

    loadData()
  }, [siteId])

  const updateStandard = (standardId: string, data: EvidenceIndicator[]) => {
    if (!siteId) return

    switch (standardId) {
      case '8':
        setStandard8(data)
        break
      case '10':
        setStandard10(data)
        break
      case '11':
        setStandard11(data)
        break
      case '12':
        setStandard12(data)
        break
    }

    const saveData = async () => {
      const standards = {
        '8': standardId === '8' ? data : standard8,
        '10': standardId === '10' ? data : standard10,
        '11': standardId === '11' ? data : standard11,
        '12': standardId === '12' ? data : standard12,
      }
      
      await saveSiteMetadata(siteId, standards)
      
      const cacheKey = `site-metadata-${siteId}`
      sessionStorage.setItem(cacheKey, JSON.stringify({
        siteId,
        standards
      }))
    }

    saveData()
  }

  const handleStandard8Update = (data: EvidenceIndicator[]) => updateStandard('8', data)
  const handleStandard10Update = (data: EvidenceIndicator[]) => updateStandard('10', data)
  const handleStandard11Update = (data: EvidenceIndicator[]) => updateStandard('11', data)
  const handleStandard12Update = (data: EvidenceIndicator[]) => updateStandard('12', data)

  const getCompletionStats = (data: EvidenceIndicator[]) => {
    const applicableData = data.filter(ei => !ei.notApplicable)
    const total = applicableData.length
    const complete = applicableData.filter((ei) => ei.documents.length > 0).length
    return { total, complete, percentage: total > 0 ? Math.round((complete / total) * 100) : 0 }
  }

  const stats8 = getCompletionStats(standard8)
  const stats10 = getCompletionStats(standard10)
  const stats11 = getCompletionStats(standard11)
  const stats12 = getCompletionStats(standard12)

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <header className="bg-[#152456] text-white py-8 px-6 border-b-4 border-[#59b7df]">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-6">
                <img src="/Blue-TJU_logo.jpg" alt="Thomas Jefferson University" className="h-20" />
              </div>
              <div className="flex gap-2">
                <div className="h-10 w-32 bg-white/20 rounded animate-pulse" />
                <div className="h-10 w-40 bg-white/20 rounded animate-pulse" />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-2">
              APEx Accreditation Dashboard
              {siteName && <span className="text-[#59b7df]"> - {siteName}</span>}
            </h1>
            <p className="text-lg text-[#59b7df]">Loading documentation...</p>
          </div>
        </header>
        
        <div className="bg-gradient-to-br from-[#152456] to-[#4e5259] py-8 px-6">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="bg-white/95 border-none shadow-lg">
                  <CardHeader className="pb-3">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-24" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-16 mb-2" />
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-32" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-[#152456] text-white py-8 px-6 border-b-4 border-[#59b7df]">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-6">
              <img src="/Blue-TJU_logo.jpg" alt="Thomas Jefferson University" className="h-20" />
            </div>
            <div className="flex gap-2">
              {siteId && (
                <Button 
                  asChild
                  variant="outline" 
                  className="bg-white hover:bg-[#dfe1df] text-[#152456] border-2 border-white font-semibold"
                >
                  <Link href="/">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Sites
                  </Link>
                </Button>
              )}
              <Button 
                asChild
                variant="outline" 
                className="bg-white hover:bg-[#dfe1df] text-[#152456] border-white"
              >
                <Link href="/admin">
                  <Settings className="w-4 h-4 mr-2" />
                  Admin Dashboard
                </Link>
              </Button>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2">
            APEx Accreditation Dashboard
            {siteName && <span className="text-[#59b7df]"> - {siteName}</span>}
          </h1>
          <p className="text-lg text-[#59b7df]">Radiation Oncology Department - Physics Documentation Repository</p>
        </div>
      </header>

      {/* Overview Stats */}
      <div className="bg-gradient-to-br from-[#152456] to-[#4e5259] py-8 px-6">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-white/95 border-none shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Standard 8</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-[#152456]">{stats8.percentage}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats8.complete} of {stats8.total} complete
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/95 border-none shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Standard 10</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-[#152456]">{stats10.percentage}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats10.complete} of {stats10.total} complete
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/95 border-none shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Standard 11</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-[#152456]">{stats11.percentage}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats11.complete} of {stats11.total} complete
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/95 border-none shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Standard 12</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-[#152456]">{stats12.percentage}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats12.complete} of {stats12.total} complete
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="standard8" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-[#dfe1df] h-auto">
            <TabsTrigger
              value="standard8"
              className="data-[state=active]:bg-[#152456] data-[state=active]:text-white py-3"
            >
              <div className="text-left">
                <div className="font-bold">Standard 8</div>
                <div className="text-xs">Radiation Safety</div>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="standard10"
              className="data-[state=active]:bg-[#152456] data-[state=active]:text-white py-3"
            >
              <div className="text-left">
                <div className="font-bold">Standard 10</div>
                <div className="text-xs">Facility & Equipment</div>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="standard11"
              className="data-[state=active]:bg-[#152456] data-[state=active]:text-white py-3"
            >
              <div className="text-left">
                <div className="font-bold">Standard 11</div>
                <div className="text-xs">TPS QA</div>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="standard12"
              className="data-[state=active]:bg-[#152456] data-[state=active]:text-white py-3"
            >
              <div className="text-left">
                <div className="font-bold">Standard 12</div>
                <div className="text-xs">Quality Management</div>
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="standard8" className="mt-6">
            <StandardSection
              title="Standard 8 - Radiation Safety"
              description="Personnel monitoring, radioactive material handling, and radiation surveys"
              evidenceIndicators={standard8}
              onUpdate={handleStandard8Update}
              standardId="8"
              siteId={siteId}
            />
          </TabsContent>

          <TabsContent value="standard10" className="mt-6">
            <StandardSection
              title="Standard 10 - Facility and Equipment"
              description="Facility radiation shielding calculations and validation"
              evidenceIndicators={standard10}
              onUpdate={handleStandard10Update}
              standardId="10"
              siteId={siteId}
            />
          </TabsContent>

          <TabsContent value="standard11" className="mt-6">
            <StandardSection
              title="Standard 11 - Information Management / TPS QA"
              description="Treatment planning system commissioning and quality assurance"
              evidenceIndicators={standard11}
              onUpdate={handleStandard11Update}
              standardId="11"
              siteId={siteId}
            />
          </TabsContent>

          <TabsContent value="standard12" className="mt-6">
            <StandardSection
              title="Standard 12 - Quality Management of Treatment Procedures and Modalities"
              description="QA for treatment equipment, simulation equipment, and external validation"
              evidenceIndicators={standard12}
              onUpdate={handleStandard12Update}
              standardId="12"
              siteId={siteId}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
