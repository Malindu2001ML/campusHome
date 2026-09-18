'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Home, Plus, TrendingUp } from 'lucide-react'
import { CampusShell, Container, GlassCard, PageIntro, Stat, buttonClass } from '@/components/campus-shell'
import { propertiesAPI, landlordAPI } from '@/lib/api'
import { useRequireAuth } from '@/lib/auth'

interface Property {
  id: number;
  title: string;
  location: string;
  rent_price: string | number;
  status: string;
  beds: number;
  created_at?: string;
}

export default function Dashboard() {
  useRequireAuth('landlord')
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadingId, setUploadingId] = useState<number | null>(null)

  // Decorative bar graph — kept as visual element only (relative heights)
  const graph = [38, 55, 42, 72, 58, 86, 68, 94, 76, 83, 63, 98]

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const res = await landlordAPI.getProperties()
        const raw = res.data
          setProperties(Array.isArray(raw) ? raw : raw?.results ?? [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProps()
  }, [])

  const handlePhotoUpload = async (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    const file = e.target.files[0]
    const formData = new FormData()
    formData.append('images', file)
    setUploadingId(id)
    try {
      await propertiesAPI.uploadImages(id, formData)
      alert('Photo uploaded successfully!')
    } catch (err) {
      console.error(err)
      alert('Failed to upload photo')
    } finally {
      setUploadingId(null)
    }
  }

  // Derive real stats from the fetched properties
  const activeCount = properties.filter(p => p.status === 'approved').length
  const pendingCount = properties.filter(p => p.status === 'pending').length
  const totalCount = properties.length

  return (
    <CampusShell role="landlord">
      <Container>
        <PageIntro
          eyebrow="Landlord workspace"
          title="Your dashboard"
          text="Track your properties and manage your listings."
          action={<Link href="/landlord/add-property" className={buttonClass}><Plus size={17} /> Add property</Link>}
        />

        {/* Real stats from API */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Total listings" value={loading ? '…' : String(totalCount)} trend={loading ? '' : `${activeCount} approved · ${pendingCount} pending`} />
          <Stat label="Active listings" value={loading ? '…' : String(activeCount)} trend="Approved by admin" />
          <Stat label="Pending review" value={loading ? '…' : String(pendingCount)} trend="Awaiting admin approval" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
          {/* Decorative performance chart */}
          <GlassCard>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Listing performance</h2>
                <p className="mt-1 text-sm text-slate-500">Illustrative view trend — last 12 weeks</p>
              </div>
            </div>
            <div className="flex h-56 items-end gap-3 border-b border-slate-100 px-2 dark:border-slate-800">
              {graph.map((height, i) => (
                <div key={i} className="group flex flex-1 flex-col items-center gap-2">
                  <div style={{ height: `${height}%` }} className="w-full rounded-t-lg bg-blue-100 transition group-hover:bg-blue-600 dark:bg-blue-950/60" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-emerald-600">
              <TrendingUp size={16} /> Performance tracking — connect analytics for live data
            </div>
          </GlassCard>

          {/* Recent properties as "activity" */}
          <GlassCard>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Recent listings</h2>
              <Link href="/landlord/add-property" className="text-sm font-semibold text-blue-600">Add new</Link>
            </div>
            <div className="space-y-5">
              {loading ? (
                <p className="text-sm text-slate-500">Loading…</p>
              ) : properties.length === 0 ? (
                <p className="text-sm text-slate-500">No properties yet. Add your first listing!</p>
              ) : (
                properties.slice(0, 4).map(prop => (
                  <div key={prop.id} className="flex gap-3">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40">
                      <Home size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{prop.title}</p>
                      <p className="truncate text-xs text-slate-500">{prop.location}</p>
                      <p className="mt-1 text-[11px] font-semibold capitalize text-slate-400">{prop.status}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Properties table */}
        <GlassCard className="mt-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">Your properties</h2>
            <Link href="/landlord/add-property" className="text-sm font-semibold text-blue-600">Manage listings</Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-slate-500">Loading properties…</p>
            ) : properties.length === 0 ? (
              <p className="text-sm text-slate-500">No properties yet.</p>
            ) : (
              properties.map(prop => (
                <div key={prop.id} className="flex items-center gap-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950/50">
                    <Home size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{prop.title}</p>
                    <p className="text-xs text-slate-500">{prop.location} · LKR {prop.rent_price}/month</p>
                  </div>
                  <span className={`hidden rounded-full px-3 py-1 text-xs font-bold sm:block ${prop.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : prop.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                    {prop.status}
                  </span>
                  <label className="cursor-pointer rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30">
                    {uploadingId === prop.id ? 'Uploading…' : 'Upload Photo'}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={e => handlePhotoUpload(prop.id, e)}
                      disabled={uploadingId === prop.id}
                    />
                  </label>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </Container>
    </CampusShell>
  )
}
