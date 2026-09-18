'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, House, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useState, useEffect } from 'react'

export function CampusShell({ children, role = 'student' }: { children: React.ReactNode; role?: 'student' | 'landlord' | 'admin' }) {
  const path = usePathname()
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('access_token'))
  }, [])
  const links = role === 'student' ? [['/student/listings','Find homes'],['/student/roommate','Roommate match'],['/messages','Messages']] : role === 'landlord' ? [['/landlord/dashboard','Dashboard'],['/landlord/add-property','Add property'],['/landlord/documents','Documents'],['/messages','Messages']] : [['/admin/dashboard','Admin dashboard'],['/messages','Messages']]
  return <div className={dark ? 'dark' : ''}><div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0f172a] dark:text-slate-100">
<header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80"><nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8"><Link href="/" className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20"><House size={18}/></span><span className="text-lg font-bold tracking-tight">Campus<span className="text-blue-600">Home</span></span></Link><div className="hidden items-center gap-7 text-sm font-medium text-slate-500 dark:text-slate-300 md:flex">{links.map(([href,label]) => <Link key={href} href={href} className={path === href ? 'text-blue-600' : 'transition hover:text-blue-600'}>{label}</Link>)}</div><div className="flex items-center gap-2"><button onClick={() => setDark(!dark)} aria-label="Toggle dark mode" className="rounded-full p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><button aria-label="Notifications" className="hidden rounded-full p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 sm:block"><Bell size={18}/></button>{isLoggedIn ? (<button onClick={() => {localStorage.removeItem('access_token');localStorage.removeItem('refresh_token');localStorage.removeItem('user');setIsLoggedIn(false);window.location.href = '/login'}} className="hidden rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white sm:block">Log out</button>) : (<Link href="/login" className="hidden rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white sm:block">Log in</Link>)}<button onClick={() => setOpen(!open)} className="rounded-lg p-2 md:hidden" aria-label="Open navigation">{open ? <X/> : <Menu/>}</button></div></nav>{open && <div className="border-t border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-950 md:hidden">{links.map(([href,label]) => <Link onClick={() => setOpen(false)} key={href} href={href} className="block py-2 text-sm font-medium">{label}</Link>)}{isLoggedIn ? (<button onClick={() => {localStorage.removeItem('access_token');localStorage.removeItem('refresh_token');localStorage.removeItem('user');setIsLoggedIn(false);window.location.href = '/login'}} className="mt-2 block py-2 text-sm font-semibold text-red-500">Log out</button>) : (<Link href="/login" className="mt-2 block py-2 text-sm font-semibold text-blue-600">Log in</Link>)}</div>}</header>    {children}
  </div></div>
}

export function PageIntro({ eyebrow, title, text, action }: { eyebrow: string; title: string; text?: string; action?: React.ReactNode }) { return <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-600">{eyebrow}</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>{text && <p className="mt-3 max-w-2xl text-slate-500 dark:text-slate-400">{text}</p>}</div>{action}</div> }
export function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) { return <div className={`rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/70 ${className}`}>{children}</div> }
export function Stat({ label, value, trend }: { label: string; value: string; trend?: string }) { return <GlassCard><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p>{trend && <p className="mt-2 text-xs font-semibold text-emerald-600">{trend}</p>}</GlassCard> }
export function Field({ label, placeholder, type = 'text', value, onChange }: { label: string; placeholder?: string; type?: string; value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) { return <label className="block"><span className="mb-2 block text-sm font-semibold">{label}</span><input type={type} placeholder={placeholder} value={value} onChange={onChange} autoComplete="off" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800" /></label> } 
export const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-700'
export const secondaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
export function SearchBar() { return <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800"><Search size={18} className="text-blue-600"/><input placeholder="Search by area, campus or property" className="w-full bg-transparent text-sm outline-none" /></div> }
export interface Property {
  id: string | number;
  title: string;
  location: string;
  rent_price: string | number;
  beds: number;
  baths?: number;
  distance_km?: number;
  images?: { id: number; image: string; uploaded_at: string }[];
}
export function HomeCard({ home }: { home: Property }) { return <Link href={`/student/listings/${home.id}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900"><img src={home.images?.[0]?.image || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80'} alt={home.title} className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"/><div className="p-5"><div className="flex items-start justify-between"><div><h3 className="font-semibold">{home.title}</h3><p className="mt-1 text-sm text-slate-500">{home.location} · {home.distance_km ?? '?'} km from KDU</p></div><span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">Verified</span></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800"><span className="text-sm text-slate-500">{home.beds} bedrooms · WiFi</span><strong>LKR {home.rent_price}<small className="block text-right text-[10px] font-normal text-slate-400">/ month</small></strong></div></div></Link> }
export function Container({ children }: { children: React.ReactNode }) { return <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">{children}</main> }
export function Tabs({ items, active, onChange }: { items: string[]; active: string; onChange: (v:string)=>void }) { return <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{items.map(item => <button key={item} onClick={() => onChange(item)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${active===item?'bg-white text-blue-600 shadow-sm dark:bg-slate-700':'text-slate-500'}`}>{item}</button>)}</div> }

export function AuthShell({ children }: { children: React.ReactNode }) { return <CampusShell><main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,.16),_transparent_35%)] px-5 py-12"><div className="w-full max-w-md">{children}</div></main></CampusShell> }

export function UploadZone({ title = 'Upload documents', onFileSelect, uploading }: { title?: string; onFileSelect?: (file: File) => void; uploading?: boolean }) { return <div className="relative rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-800/60"><p className="font-semibold">{title}</p><p className="mt-2 text-sm text-slate-500">PDF, JPG or PNG · up to 10MB</p><input type="file" accept=".pdf,.jpg,.jpeg,.png" className="absolute inset-0 w-full h-full cursor-pointer opacity-0" disabled={uploading} onChange={(e) => { if (e.target.files?.[0] && onFileSelect) onFileSelect(e.target.files[0]) }} /><button className={`${secondaryButton} mt-5`} disabled={uploading}>{uploading ? 'Uploading...' : 'Choose files'}</button></div> }

export function Sidebar({ items }: { items: string[] }) { return <aside className="hidden w-56 shrink-0 lg:block"><div className="sticky top-28 space-y-1">{items.map((item,i) => <button key={item} className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${i===0?'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300':'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>{item}</button>)}</div></aside> }

export function QuickSearch() { return <SearchBar/> }

export const Icons = { Search, Menu }

