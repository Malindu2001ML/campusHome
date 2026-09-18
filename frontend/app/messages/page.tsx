'use client'
import { useEffect, useState } from 'react'
import { Paperclip, Search, Send } from 'lucide-react'
import { CampusShell, Container } from '@/components/campus-shell'
import { messagingAPI } from '@/lib/api'

// Shape returned by the backend ConversationSerializer
export interface Conversation {
  id: number;
  student_name: string;
  landlord_name: string;
  last_message: { content: string; created_at: string } | null;
  created_at: string;
}

// Shape returned by MessageSerializer
export interface Message {
  id: number;
  sender_name: string;
  content: string;
  created_at: string;
  is_read: boolean;
  is_me: boolean;
}

// Colours to cycle through for avatar backgrounds
const AVATAR_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-violet-100 text-violet-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
]

export default function Messages() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [active, setActive] = useState<number | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  // Determine current user role from localStorage so we can pick the right display name
  const [userRole, setUserRole] = useState<string>('student')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user')
      if (stored) {
        const parsed = JSON.parse(stored)
        setUserRole(parsed.role || 'student')
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await messagingAPI.getConversations()
        const raw = res.data
        const data: Conversation[] = Array.isArray(raw) ? raw : raw?.results ?? []
        setConversations(data)
        setConversations(data)
        if (data.length > 0) {
          setActive(data[0].id)
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchConversations()
  }, [])

  useEffect(() => {
    if (!active) return
    const fetchMessages = async () => {
      try {
        const res = await messagingAPI.getMessages(active)
        setMessages(res.data)
      } catch (err) {
        console.error('Failed to fetch messages:', err)
      }
    }
    fetchMessages()
  }, [active])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !active || sending) return
    setSending(true)
    try {
      const res = await messagingAPI.sendMessage(active, text)
      setMessages(prev => [...prev, res.data])
      setText('')
    } catch (err) {
      console.error('Failed to send message:', err)
    } finally {
      setSending(false)
    }
  }

  // Resolve the display name for a conversation based on who the current user is:
  // Students see the landlord's name; landlords/admins see the student's name.
  const getDisplayName = (conv: Conversation) =>
    userRole === 'student' ? conv.landlord_name : conv.student_name

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map(w => w[0] || '')
      .slice(0, 2)
      .join('')
      .toUpperCase()

  const activeConv = conversations.find(c => c.id === active) || null
  const activeConvIdx = activeConv ? conversations.indexOf(activeConv) : 0

  return (
    <CampusShell>
      <Container>
        <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:grid-cols-[320px_1fr]">
          {/* Sidebar */}
          <aside className="border-b border-slate-200 dark:border-slate-800 lg:border-b-0 lg:border-r">
            <div className="p-5">
              <h1 className="text-xl font-bold">Messages</h1>
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 dark:bg-slate-800">
                <Search size={16} className="text-slate-400" />
                <input
                  placeholder="Search conversations"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>
            <div>
              {loading ? (
                <div className="p-4 text-sm text-slate-500">Loading conversations…</div>
              ) : conversations.length === 0 ? (
                <div className="p-4 text-sm text-slate-500">No conversations yet.</div>
              ) : (
                conversations.map((conv, idx) => {
                  const displayName = getDisplayName(conv)
                  const initials = getInitials(displayName)
                  const colorClass = AVATAR_COLORS[idx % AVATAR_COLORS.length]
                  const lastText = conv.last_message?.content || 'No messages yet'
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setActive(conv.id)}
                      className={`flex w-full gap-3 border-t border-slate-100 p-4 text-left dark:border-slate-800 ${active === conv.id ? 'bg-blue-50 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colorClass}`}>
                        {initials}
                      </span>
                      <span className="min-w-0">
                        <strong className="block text-sm">{displayName}</strong>
                        <span className="block truncate text-xs text-slate-500">{lastText}</span>
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </aside>

          {/* Chat panel */}
          <section className="flex flex-col">
            {activeConv ? (
              <>
                <div className="flex items-center gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${AVATAR_COLORS[activeConvIdx % AVATAR_COLORS.length]}`}>
                    {getInitials(getDisplayName(activeConv))}
                  </span>
                  <div>
                    <h2 className="font-bold">{getDisplayName(activeConv)}</h2>
                    <p className="text-xs text-slate-500">
                      {userRole === 'student' ? 'Landlord' : 'Student'}
                    </p>
                  </div>
                  <span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" />
                </div>

                <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
                  {messages.length === 0 ? (
                    <p className="text-center text-sm text-slate-400">No messages yet. Say hi! 👋</p>
                  ) : (
                    messages.map(m =>
                      m.is_me ? (
                        <div key={m.id} className="ml-auto max-w-md rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-sm leading-6 text-white shadow-sm">
                          {m.content}
                        </div>
                      ) : (
                        <div key={m.id} className="max-w-md rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-sm leading-6 shadow-sm dark:bg-slate-800">
                          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400">{m.sender_name}</span>
                          {m.content}
                        </div>
                      )
                    )
                  )}
                </div>

                <form onSubmit={handleSend} className="flex items-center gap-3 border-t border-slate-200 p-4 dark:border-slate-800">
                  <button type="button" aria-label="Attach file" className="text-slate-400 hover:text-slate-600">
                    <Paperclip size={19} />
                  </button>
                  <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Write a message…"
                    className="flex-1 rounded-xl bg-slate-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                    aria-label="Send message"
                  >
                    <Send size={17} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                Select a conversation to start chatting
              </div>
            )}
          </section>
        </div>
      </Container>
    </CampusShell>
  )
}

