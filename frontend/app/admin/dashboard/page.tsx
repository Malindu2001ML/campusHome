'use client'
import { useEffect, useState } from 'react'
import { Check, Flag, Home, ShieldCheck, Users, X } from 'lucide-react'
import { CampusShell, Container, GlassCard, PageIntro, Stat, Tabs } from '@/components/campus-shell'
import { adminAPI } from '@/lib/api'
import { useRequireAuth } from '@/lib/auth'

interface AdminProperty {
  id: number;
  landlord_name: string;
  title: string;
  location: string;
  rent_price: string | number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: string;
  is_verified: boolean;
  is_active: boolean;
}

interface AdminDocument {
  id: number;
  landlord_name: string;
  doc_type: string;
  document: string;
  is_approved: boolean;
  uploaded_at: string;
}

export default function Admin() {
  useRequireAuth('admin')
  const [tab, setTab] = useState('Overview')
  const [properties, setProperties] = useState<AdminProperty[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [documents, setDocuments] = useState<AdminDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propsRes, usersRes, docsRes] = await Promise.all([
          adminAPI.getProperties(),
          adminAPI.getUsers(),
          adminAPI.getDocuments(),
        ])
        const propsRaw = propsRes.data
          setProperties(Array.isArray(propsRaw) ? propsRaw : propsRaw?.results ?? [])
        const usersRaw = usersRes.data
        setUsers(Array.isArray(usersRaw) ? usersRaw : usersRaw?.results ?? [])
        const docsRaw = docsRes.data
        setDocuments(Array.isArray(docsRaw) ? docsRaw : docsRaw?.results ?? [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handlePropertyAction = async (id: number, action: 'approve' | 'reject') => {
    setActionLoading(id)
    try {
      await adminAPI.approveProperty(id, action)
      // Optimistic update
      setProperties(prev =>
        prev.map(p => p.id === id ? { ...p, status: action === 'approve' ? 'approved' : 'rejected' } : p)
      )
    } catch (err) {
      console.error('Failed to update property:', err)
      alert('Action failed. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleUserAction = async (id: number, action: 'ban' | 'unban') => {
    setActionLoading(id)
    try {
      await adminAPI.banUser(id, action)
      setUsers(prev =>
        prev.map(u => u.id === id ? { ...u, is_active: action === 'unban' } : u)
      )
    } catch (err) {
      console.error('Failed to update user:', err)
      alert('Action failed. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  // Stats derived from real data
  const totalStudents = users.filter(u => u.role === 'student').length
  const totalLandlords = users.filter(u => u.role === 'landlord').length
  const approvedListings = properties.filter(p => p.status === 'approved').length
  const pendingListings = properties.filter(p => p.status === 'pending').length
  const pendingDocs = documents.filter(d => !d.is_approved).length

  return (
    <CampusShell role="admin">
      <Container>
        <PageIntro eyebrow="Operations" title="Admin command center" text="Keep CampusHome safe, trusted and growing." />
        <Tabs items={['Overview', 'Users', 'Listings', 'Documents']} active={tab} onChange={setTab} />

        {/* ── OVERVIEW TAB ── */}
        {tab === 'Overview' && (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total students" value={loading ? '…' : String(totalStudents)} trend="Registered users" />
              <Stat label="Verified landlords" value={loading ? '…' : String(totalLandlords)} trend="Active on platform" />
              <Stat label="Approved listings" value={loading ? '…' : String(approvedListings)} trend={`${pendingListings} pending review`} />
              <Stat label="Pending docs" value={loading ? '…' : String(pendingDocs)} trend="Needs review" />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
              <GlassCard>
                <h2 className="text-lg font-bold">Pending listings</h2>
                <div className="mt-5 space-y-3">
                  {loading ? (
                    <p className="text-sm text-slate-500">Loading…</p>
                  ) : properties.filter(p => p.status === 'pending').length === 0 ? (
                    <p className="text-sm text-slate-500">No pending listings 🎉</p>
                  ) : (
                    properties
                      .filter(p => p.status === 'pending')
                      .slice(0, 5)
                      .map(prop => (
                        <div key={prop.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                            <ShieldCheck size={16} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{prop.title}</p>
                            <p className="truncate text-xs text-slate-500">{prop.landlord_name} · {prop.location}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handlePropertyAction(prop.id, 'approve')}
                              disabled={actionLoading === prop.id}
                              className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-200 disabled:opacity-50"
                            >
                              <Check size={12} className="inline mr-1" />Approve
                            </button>
                            <button
                              onClick={() => handlePropertyAction(prop.id, 'reject')}
                              disabled={actionLoading === prop.id}
                              className="rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-200 disabled:opacity-50"
                            >
                              <X size={12} className="inline mr-1" />Reject
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="text-lg font-bold">Platform breakdown</h2>
                <div className="mt-6 space-y-5">
                  {[
                    ['Approved listings', approvedListings, properties.length, 'bg-emerald-500'],
                    ['Pending listings', pendingListings, properties.length, 'bg-amber-500'],
                    ['Verified docs', documents.filter(d => d.is_approved).length, documents.length, 'bg-blue-500'],
                  ].map(([label, value, total, color]) => {
                    const pct = total ? Math.round(((value as number) / (total as number)) * 100) : 0
                    return (
                      <div key={label as string}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="font-semibold">{label}</span>
                          <span className="text-slate-500">{loading ? '…' : `${pct}%`}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className={`h-2 rounded-full ${color}`} style={{ width: loading ? '0%' : `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </GlassCard>
            </div>
          </>
        )}

        {/* ── LISTINGS TAB ── */}
        {tab === 'Listings' && (
          <GlassCard className="mt-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">All landlord listings</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800">
                {properties.length} total · {pendingListings} pending
              </span>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading listings…</p>
            ) : properties.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No listings found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Property</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Landlord</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Location</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Rent</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Status</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {properties.map(prop => (
                      <tr key={prop.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40">
                              <Home size={16} />
                            </div>
                            <span className="font-semibold">{prop.title}</span>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-slate-600 dark:text-slate-300">{prop.landlord_name}</td>
                        <td className="py-4 pr-4 text-slate-500">{prop.location}</td>
                        <td className="py-4 pr-4 font-semibold">LKR {prop.rent_price}</td>
                        <td className="py-4 pr-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                            prop.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : prop.status === 'pending'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                          }`}>
                            {prop.status}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="flex gap-2">
                            {prop.status !== 'approved' && (
                              <button
                                id={`approve-prop-${prop.id}`}
                                onClick={() => handlePropertyAction(prop.id, 'approve')}
                                disabled={actionLoading === prop.id}
                                className="flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-200 disabled:opacity-50 dark:bg-emerald-950/40 dark:text-emerald-400"
                              >
                                <Check size={12} />Approve
                              </button>
                            )}
                            {prop.status !== 'rejected' && (
                              <button
                                id={`reject-prop-${prop.id}`}
                                onClick={() => handlePropertyAction(prop.id, 'reject')}
                                disabled={actionLoading === prop.id}
                                className="flex items-center gap-1 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-200 disabled:opacity-50 dark:bg-rose-950/40 dark:text-rose-400"
                              >
                                <X size={12} />Reject
                              </button>
                            )}
                            {prop.status === 'approved' && (
                              <button
                                onClick={() => handlePropertyAction(prop.id, 'reject')}
                                disabled={actionLoading === prop.id}
                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700"
                              >
                                <X size={12} />Revoke
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        )}

        {/* ── USERS TAB ── */}
        {tab === 'Users' && (
          <GlassCard className="mt-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">All users</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800">
                {users.length} total
              </span>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading users…</p>
            ) : users.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No users found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">User</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Email</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Role</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Status</th>
                      <th className="pb-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {users.map(user => (
                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                              {user.username[0]?.toUpperCase()}
                            </div>
                            <span className="font-semibold">{user.username}</span>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-slate-500">{user.email}</td>
                        <td className="py-4 pr-4">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold capitalize text-slate-600 dark:bg-slate-800">
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4 pr-4">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {user.is_active ? 'Active' : 'Banned'}
                          </span>
                        </td>
                        <td className="py-4">
                          {user.role !== 'admin' && (
                            <button
                              onClick={() => handleUserAction(user.id, user.is_active ? 'ban' : 'unban')}
                              disabled={actionLoading === user.id}
                              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${
                                user.is_active
                                  ? 'bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950/40 dark:text-rose-400'
                                  : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400'
                              }`}
                            >
                              {user.is_active ? <><X size={12} />Ban</> : <><Check size={12} />Unban</>}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        )}

        {/* ── DOCUMENTS TAB ── */}
        {tab === 'Documents' && (
          <GlassCard className="mt-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Verification documents</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800">
                {pendingDocs} pending
              </span>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading documents…</p>
            ) : documents.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No documents uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {documents.map(doc => (
                  <div key={doc.id} className="flex items-center gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950/40">
                      <Flag size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{doc.doc_type}</p>
                      <p className="text-xs text-slate-500">{doc.landlord_name}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${doc.is_approved ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {doc.is_approved ? 'Approved' : 'Pending'}
                    </span>
                    {!doc.is_approved && (
                      <button
                        onClick={async () => {
                          try {
                            await adminAPI.approveDocument(doc.id, 'approve')
                            setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, is_approved: true } : d))
                          } catch {
                            alert('Failed to approve document')
                          }
                        }}
                        className="flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-200"
                      >
                        <Check size={12} />Approve
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        )}

      </Container>
    </CampusShell>
  )
}
