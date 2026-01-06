# TJU Radiation Oncology APEx Accreditation Dashboard

A comprehensive document management system for tracking APEx accreditation requirements for the Thomas Jefferson University Radiation Oncology Department.

## Features

- **4 Standards Organized**: Standards 8, 10, 11, and 12 with all evidence indicators
- **Progress Tracking**: Real-time completion statistics for each standard
- **File Upload with Vercel Blob**: Permanent storage for PDFs and Excel files
- **External Link Support**: Link to documents stored on network drives or cloud storage
- **Visual Status Indicators**: Clear badges showing required vs. optional items and completion status
- **TJU Branding**: Professional design using official TJU colors and logo

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Vercel account with Blob storage enabled
- Environment variable `BLOB_READ_WRITE_TOKEN` configured

### Installation

1. Clone or download this project
2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## How to Use

### Adding Documents

1. Navigate to the appropriate Standard tab (8, 10, 11, or 12)
2. Find the Evidence Indicator you want to add documentation for
3. Click the "Add Document" button
4. Choose your document type:
   - **PDF File**: Upload QA reports, procedures, or other PDF documents
   - **Excel File**: Upload spreadsheet-based QA logs or tracking sheets
   - **External Link**: Link to documents stored elsewhere (network drive, SharePoint, etc.)
5. Select your file or enter the link information
6. Click "Add Document" to save

Files uploaded as PDFs or Excel files are permanently stored in Vercel Blob storage and can be accessed anytime via the dashboard.

### Viewing Documents

- Each uploaded document appears in the Evidence Indicator card
- Click the external link icon to open/download the document
- Documents show the upload date for tracking purposes

### Deleting Documents

- Click the trash icon next to any document to remove it
- If the document was uploaded to Blob storage, it will be permanently deleted
- Confirm the deletion when prompted

## Standards Coverage

### Standard 8 - Radiation Safety
- Personnel Radiation Monitoring (8.2.1)
- Radiation Safety Processes (8.3.1-6)
- Patient-related Radiation Surveys (8.4.1-3)

### Standard 10 - Facility and Equipment
- Facility Radiation Shielding (10.1.1-3)

### Standard 11 - Information Management / TPS QA
- TPS Commissioning (11.2.1)
- Beam Models and TPS Validation (11.2.2)
- Ongoing TPS QA (11.2.3)

### Standard 12 - Quality Management
- Linac QA (Daily, Monthly, Annual)
- HDR Equipment QA
- Simulation Equipment QA
- External Output Verification
- Equipment Acceptance and Commissioning
- Preventative Maintenance

## File Storage

Files are organized in Vercel Blob storage with the following structure:

\`\`\`
apex-documents/
  ├── standard8/
  │   ├── 8.2.1/
  │   ├── 8.3/
  │   └── 8.4/
  ├── standard10/
  │   └── 10.1/
  ├── standard11/
  │   ├── 11.2.1/
  │   ├── 11.2.2/
  │   └── 11.2.3/
  └── standard12/
      ├── 12.1.1/
      ├── 12.1.2/
      └── ...
\`\`\`

This structure makes it easy to locate specific documents and ensures organized storage.

## API Endpoints

- `POST /api/upload` - Upload files to Vercel Blob
- `DELETE /api/delete` - Delete files from Vercel Blob
- `GET /api/documents` - List all uploaded documents

## Tech Stack

- **Framework**: Next.js 16 with React 19
- **Styling**: Tailwind CSS v4 with TJU brand colors
- **Components**: shadcn/ui components
- **Storage**: Vercel Blob for file uploads
- **TypeScript**: Full type safety throughout

## Deployment

This project is ready to deploy to Vercel:

1. Push your code to GitHub
2. Import the repository in Vercel
3. Ensure the `BLOB_READ_WRITE_TOKEN` environment variable is set
4. Deploy

## Support

For questions about APEx accreditation requirements, refer to the APEx Standards Guide or contact your accreditation coordinator.
