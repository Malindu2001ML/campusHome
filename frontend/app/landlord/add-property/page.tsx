'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Check, ImagePlus, X } from 'lucide-react'
import { CampusShell, Container, Field, GlassCard, PageIntro, buttonClass, secondaryButton } from '@/components/campus-shell'
import { propertiesAPI } from '@/lib/api'
import { useRequireAuth } from '@/lib/auth'

interface FormState {
  title: string
  description: string
  rent_price: string
  distance_km: string
  location: string
  beds: string
  baths: string
  has_wifi: boolean
  has_parking: boolean
  has_water: boolean
}

const INITIAL: FormState = {
  title: '',
  description: '',
  rent_price: '',
  distance_km: '',
  location: '',
  beds: '',
  baths: '',
  has_wifi: false,
  has_parking: false,
  has_water: false,
}

export default function AddProperty() {
  useRequireAuth('landlord')
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<FormState>(INITIAL)
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<'idle' | 'creating' | 'uploading'>('idle')

  const set = (field: keyof FormState, value: string | boolean) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleImageSelect = (files: FileList | null) => {
    if (!files) return
    const newFiles = Array.from(files)
    setImages(prev => [...prev, ...newFiles])
    setPreviews(prev => [...prev, ...newFiles.map(f => URL.createObjectURL(f))])
  }

  const removeImage = (idx: number) => {
    URL.revokeObjectURL(previews[idx])
    setImages(prev => prev.filter((_, i) => i !== idx))
    setPreviews(prev => prev.filter((_, i) => i !== idx))
  }

  const validate = (): string | null => {
    if (!form.title.trim()) return 'Property name is required'
    if (!form.description.trim()) return 'Description is required'
    if (!form.rent_price || Number(form.rent_price) <= 0) return 'Valid monthly rent is required'
    if (!form.distance_km || Number(form.distance_km) < 0) return 'Distance from campus is required'
    if (!form.location.trim()) return 'Address is required'
    if (!form.beds || Number(form.beds) < 1) return 'Number of bedrooms is required'
    if (!form.baths || Number(form.baths) < 1) return 'Number of bathrooms is required'
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const validationError = validate()
    if (validationError) { setError(validationError); return }

    setSubmitting(true)

    try {
      // Step 1 — Create the property record (JSON)
      setStep('creating')
      const propertyPayload = {
        title: form.title.trim(),
        description: form.description.trim(),
        rent_price: Number(form.rent_price),
        distance_km: Number(form.distance_km),
        location: form.location.trim(),
        beds: Number(form.beds),
        baths: Number(form.baths),
        has_wifi: form.has_wifi,
        has_parking: form.has_parking,
        has_water: form.has_water,
      }

      const createRes = await propertiesAPI.create(propertyPayload)
      const propertyId: number = createRes.data.id

      // Step 2 — Upload images if any were selected
      if (images.length > 0) {
        setStep('uploading')
        const formData = new FormData()
        images.forEach(img => formData.append('images', img))
        await propertiesAPI.uploadImages(propertyId, formData)
      }

      // Success — go back to dashboard
      router.push('/landlord/dashboard')
    } catch (err: any) {
      console.error('Failed to create property:', err)
      const detail = err?.response?.data
      if (typeof detail === 'object') {
        // DRF validation errors come back as { field: [messages] }
        const messages = Object.entries(detail)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ')
        setError(messages)
      } else {
        setError('Failed to create listing. Please check your inputs and try again.')
      }
    } finally {
      setSubmitting(false)
      setStep('idle')
    }
  }

  const submitLabel =
    step === 'creating' ? 'Creating listing…' :
    step === 'uploading' ? `Uploading ${images.length} photo${images.length > 1 ? 's' : ''}…` :
    'Publish listing'

  return (
    <CampusShell role="landlord">
      <Container>
        <Link href="/landlord/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <PageIntro eyebrow="New listing" title="Add a property" text="Share a place students will be excited to call home." />

        <form onSubmit={handleSubmit}>
          <div className="grid gap-7 lg:grid-cols-[1fr_360px]">
            {/* ── Left col — Property details ── */}
            <GlassCard>
              <h2 className="text-lg font-bold">Property details</h2>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-400">
                  {error}
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field
                    label="Property name"
                    placeholder="e.g. The Grove Residence"
                    value={form.title}
                    onChange={e => set('title', e.target.value)}
                  />
                </div>

                <Field
                  label="Monthly rent (LKR)"
                  placeholder="45000"
                  type="number"
                  value={form.rent_price}
                  onChange={e => set('rent_price', e.target.value)}
                />

                <Field
                  label="Distance from campus (km)"
                  placeholder="0.8"
                  type="number"
                  value={form.distance_km}
                  onChange={e => set('distance_km', e.target.value)}
                />

                <Field
                  label="Bedrooms"
                  placeholder="2"
                  type="number"
                  value={form.beds}
                  onChange={e => set('beds', e.target.value)}
                />

                <Field
                  label="Bathrooms"
                  placeholder="1"
                  type="number"
                  value={form.baths}
                  onChange={e => set('baths', e.target.value)}
                />

                <div className="sm:col-span-2">
                  <Field
                    label="Address"
                    placeholder="Street, area, city"
                    value={form.location}
                    onChange={e => set('location', e.target.value)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">Description</span>
                    <textarea
                      rows={5}
                      placeholder="Tell students about the space, amenities, house rules..."
                      value={form.description}
                      onChange={e => set('description', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </label>
                </div>

                {/* Amenities toggles */}
                <div className="sm:col-span-2">
                  <p className="mb-3 text-sm font-semibold">Amenities included</p>
                  <div className="flex flex-wrap gap-3">
                    {([
                      ['has_wifi', 'WiFi'],
                      ['has_parking', 'Parking'],
                      ['has_water', 'Water included'],
                    ] as [keyof FormState, string][]).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => set(key, !form[key])}
                        className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                          form[key]
                            ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900'
                        }`}
                      >
                        {form[key] && <Check size={14} />}
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end dark:border-slate-800">
                <Link href="/landlord/dashboard" className={secondaryButton}>
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`${buttonClass} disabled:opacity-60`}
                >
                  {submitLabel}
                </button>
              </div>
            </GlassCard>

            {/* ── Right col — Photos + checklist ── */}
            <div className="space-y-5">
              <GlassCard>
                <h2 className="font-bold">Property photos</h2>
                <p className="mt-1 text-xs text-slate-500">Add up to 10 photos. JPG, PNG accepted.</p>

                {/* Preview grid */}
                {previews.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {previews.map((src, idx) => (
                      <div key={idx} className="relative aspect-square overflow-hidden rounded-xl">
                        <img src={src} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                          aria-label="Remove photo"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Drop zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-center transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:hover:bg-blue-950/20"
                >
                  <ImagePlus className="text-blue-600" size={28} />
                  <p className="mt-2 text-sm font-semibold">
                    {previews.length > 0 ? 'Add more photos' : 'Click to add photos'}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">or drag and drop</p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={e => handleImageSelect(e.target.files)}
                />

                {previews.length > 0 && (
                  <p className="mt-2 text-center text-xs text-emerald-600 font-semibold">
                    {previews.length} photo{previews.length > 1 ? 's' : ''} ready to upload
                  </p>
                )}
              </GlassCard>

              <GlassCard>
                <h2 className="font-bold">Listing checklist</h2>
                <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  {[
                    [!!form.title, 'Property name'],
                    [!!form.location, 'Accurate address'],
                    [!!form.rent_price, 'Monthly rent'],
                    [!!form.description, 'Description'],
                    [previews.length > 0, 'At least 1 photo'],
                  ].map(([done, label]) => (
                    <p key={label as string} className={String(done) === 'true' ? 'text-emerald-600' : ''}>
                      <Check
                        className={`mr-2 inline ${String(done) === 'true' ? 'text-emerald-500' : 'text-slate-300'}`}
                        size={16}
                      />
                      {label as string}
                    </p>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        </form>
      </Container>
    </CampusShell>
  )
}

