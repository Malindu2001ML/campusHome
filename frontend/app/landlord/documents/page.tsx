'use client'
import { useEffect, useState } from 'react'
import { FileCheck, FileText, Upload } from 'lucide-react'
import { CampusShell, Container, GlassCard, PageIntro, UploadZone, secondaryButton } from '@/components/campus-shell'
import { landlordAPI } from '@/lib/api'
import { useRequireAuth } from '@/lib/auth'

interface Document {
  id: number;
  doc_type: string;
  document: string;
  is_approved: boolean;
  uploaded_at: string;
}

type DocType = 'nic' | 'ownership' | 'utility'

export default function Documents() {
  useRequireAuth('landlord')
  const [docs, setDocs] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [docType, setDocType] = useState<DocType>('nic')

  const fetchDocs = async () => {
    try {
      const res = await landlordAPI.getDocuments();
      const raw = res.data
        setDocs(Array.isArray(raw) ? raw : raw?.results ?? [])
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDocs();
  }, [])

  const handleUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('doc_type', docType); // ✅ Fixed
    setUploading(true);
    try {
      await landlordAPI.uploadDocument(formData);
      alert('Document uploaded successfully');
      fetchDocs();
    } catch (err) {
      console.error(err);
      alert('Failed to upload document');
    } finally {
      setUploading(false);
    }
  }

  const docTypeLabel = (type: string) => {
    if (type === 'nic') return 'NIC'
    if (type === 'ownership') return 'Property Ownership'
    if (type === 'utility') return 'Utility Bill'
    return type
  }

  return (
    <CampusShell role="landlord">
      <Container>
        <PageIntro
          eyebrow="Verification center"
          title="Your documents"
          text="Keep your landlord verification and property documents in one secure place."
          action={
            <div className="flex items-center gap-3">
              {/* ✅ Doc type selector */}
              <select
                value={docType}
                onChange={e => setDocType(e.target.value as DocType)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="nic">NIC</option>
                <option value="ownership">Property Ownership</option>
                <option value="utility">Utility Bill</option>
              </select>

              <div className="relative">
                <button className={secondaryButton} disabled={uploading}>
                  <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload document'}
                </button>
                <input
                  type="file"
                  className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                  accept=".pdf,.jpg,.jpeg,.png"
                  disabled={uploading}
                  onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                />
              </div>
            </div>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <GlassCard>
            <h2 className="text-lg font-bold">Uploaded files</h2>
            <div className="mt-5 space-y-3">
              {loading ? (
                <p className="text-sm text-slate-500">Loading documents...</p>
              ) : docs.length === 0 ? (
                <p className="text-sm text-slate-500">No documents uploaded yet.</p>
              ) : (
                docs.map((doc, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950/50">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{docTypeLabel(doc.doc_type)}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      doc.is_approved
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {doc.is_approved ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </GlassCard>

          <div className="space-y-5">
            <UploadZone onFileSelect={handleUpload} uploading={uploading} />
            <GlassCard>
              <FileCheck className="text-emerald-500" />
              <h3 className="mt-3 font-bold">Why verify?</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Verified landlords build trust faster and appear higher in student searches.
              </p>
            </GlassCard>
          </div>
        </div>
      </Container>
    </CampusShell>
  )
}