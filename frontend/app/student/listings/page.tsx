'use client'
import { useEffect, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { CampusShell, Container, HomeCard, PageIntro, SearchBar, GlassCard, secondaryButton, Property } from '@/components/campus-shell'
import { propertiesAPI } from '@/lib/api'
import { useRequireAuth } from '@/lib/auth'

export default function Listings() {
  useRequireAuth('student')
  const [area, setArea] = useState('All areas')
  const [homes, setHomes] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProperties = async () => {
    try {
      const response = await propertiesAPI.list();
      const data = response.data;
      setHomes(Array.isArray(data) ? data : data?.results ?? []);
    } catch (error) {
      console.error("Failed to fetch properties:", error);
    } finally {
      setLoading(false);
    }
  };
    fetchProperties();
  }, [])

  const filtered = area === 'All areas' ? homes : homes.filter(h => h.location?.toLowerCase().includes(area.toLowerCase()))

  return <CampusShell><Container><PageIntro eyebrow="Student homes" title="Find your next home" text="Verified properties near campus, filtered around the way you live." action={<button className={secondaryButton}><SlidersHorizontal size={16}/> Filters</button>}/><div className="mb-7 grid gap-3 md:grid-cols-[1fr_180px_160px]"><SearchBar/><select value={area} onChange={e=>setArea(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"><option>All areas</option><option>Malabe</option><option>Kaduwela</option><option>Battaramulla</option></select><select className="rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"><option>Any budget</option><option>Under LKR 30,000</option><option>LKR 30,000+</option></select></div><div className="mb-6 flex items-center justify-between"><p className="text-sm text-slate-500">{loading ? 'Loading...' : `${filtered.length} homes near KDU`}</p><button className="text-sm font-semibold text-blue-600">Sort: Recommended</button></div><div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map(home=><HomeCard key={home.id} home={home}/>)}</div><GlassCard className="mt-8 flex flex-col items-center justify-between gap-4 bg-blue-600 text-white sm:flex-row"><div><h3 className="font-bold">Can&apos;t find the right fit?</h3><p className="mt-1 text-sm text-blue-100">Tell us what you&apos;re looking for and we&apos;ll alert you.</p></div><button className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700">Set an alert</button></GlassCard></Container></CampusShell>
}
