'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Bath, BedDouble, Check, Heart, MapPin, MessageCircle, ShieldCheck, Wifi } from 'lucide-react'
import { CampusShell, Container, GlassCard, buttonClass, secondaryButton, Property } from '@/components/campus-shell'
import { propertiesAPI } from '@/lib/api'
import { useRequireAuth } from '@/lib/auth'

export default function Detail({ params }: { params: { id: string } }) {
  useRequireAuth('student')
  const [home, setHome] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await propertiesAPI.detail(Number(params.id));
        setHome(response.data);
      } catch (error) {
        console.error("Failed to fetch property detail:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [params.id])

  if (loading) return <CampusShell><Container><p>Loading...</p></Container></CampusShell>
  if (!home) return <CampusShell><Container><p>Property not found.</p></Container></CampusShell>

  return (
    <CampusShell>
      <Container>
        <Link href="/student/listings" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft size={16} /> Back to listings</Link>
        <div className="grid gap-8 lg:grid-cols-[1.35fr_.65fr]">
          <div>
            <img src={home.images?.[0]?.image || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80'} alt={home.title} className="h-[340px] w-full rounded-[1.5rem] object-cover sm:h-[460px]" />
            <div className="mt-8 flex items-start justify-between"><div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Verified property</span><h1 className="mt-4 text-3xl font-bold">{home.title}</h1><p className="mt-2 flex items-center gap-2 text-slate-500"><MapPin size={16} />{home.location} · {home.distance_km ?? '?'} km from KDU</p></div><button className={secondaryButton}><Heart size={17} /> Save</button></div>
            <div className="mt-7 grid grid-cols-3 gap-3"><GlassCard><BedDouble className="text-blue-600" /><p className="mt-3 text-sm text-slate-500">Bedrooms</p><strong>{home.beds}</strong></GlassCard><GlassCard><Bath className="text-blue-600" /><p className="mt-3 text-sm text-slate-500">Bathrooms</p><strong>1</strong></GlassCard><GlassCard><Wifi className="text-blue-600" /><p className="mt-3 text-sm text-slate-500">Internet</p><strong>Included</strong></GlassCard></div>
            <div className="mt-8"><h2 className="text-xl font-bold">About this home</h2><p className="mt-3 leading-7 text-slate-500">A bright, fully furnished home made for students who value calm spaces, easy commutes and a friendly community. Utilities and high-speed WiFi are included.</p></div>
          </div>
          <GlassCard className="h-fit lg:sticky lg:top-28"><p className="text-sm text-slate-500">Monthly rent</p><p className="mt-1 text-3xl font-bold">LKR {home.rent_price}<span className="text-sm font-normal text-slate-400"> / month</span></p><div className="my-6 space-y-3 border-y border-slate-100 py-5 text-sm dark:border-slate-800"><p className="flex items-center gap-2"><Check size={16} className="text-emerald-500" /> Background-checked landlord</p><p className="flex items-center gap-2"><Check size={16} className="text-emerald-500" /> Flexible move-in date</p><p className="flex items-center gap-2"><Check size={16} className="text-emerald-500" /> Secure viewing request</p></div><Link href={`/messages?user=${home.id}`} className={`${buttonClass} w-full`}><MessageCircle size={17} /> Contact landlord</Link><p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-400"><ShieldCheck size={14} /> CampusHome protection included</p></GlassCard>
        </div>
      </Container>
    </CampusShell>
  )
}
