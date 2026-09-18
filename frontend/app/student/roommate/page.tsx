'use client'
import { useEffect, useState } from 'react'
import { Check, Heart, SlidersHorizontal } from 'lucide-react'
import { CampusShell, Container, GlassCard, PageIntro, secondaryButton } from '@/components/campus-shell'
import { matchingAPI, messagingAPI } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { useRequireAuth } from '@/lib/auth'

export interface RoommateMatch {
  student: {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
  };
  campus: string;
  course: string;
  year_of_study: number;
  match_score: number;
  sleep_time: string;
  cleanliness: string;
}

export default function Roommate() {
  useRequireAuth('student')
  const router = useRouter();
  const [saved, setSaved] = useState<number[]>([])
  const [people, setPeople] = useState<RoommateMatch[]>([])
  const [loading, setLoading] = useState(true)
  const [needsProfile, setNeedsProfile] = useState(false)
  const [creating, setCreating] = useState(false)

  const [formData, setFormData] = useState({
    campus: 'KDU',
    course: 'Software Engineering',
    year_of_study: 1,
    budget_min: 10000,
    budget_max: 25000,
    sleep_time: 'early',
    study_habit: 'quiet',
    cleanliness: 'neat',
    is_smoker: false,
    is_visible: false
  });

  const fetchMatches = async () => {
    try {
      const response = await matchingAPI.findMatches();
      setPeople(response.data.matches || []);
      setNeedsProfile(false);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setNeedsProfile(true);
      } else {
        console.error("Failed to fetch matches:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [])

  const handleEditProfile = async () => {
    try {
      const response = await matchingAPI.getProfile();
      setFormData({
        campus: response.data.campus || 'KDU',
        course: response.data.course || 'Software Engineering',
        year_of_study: response.data.year_of_study || 1,
        budget_min: parseFloat(response.data.budget_min) || 10000,
        budget_max: parseFloat(response.data.budget_max) || 25000,
        sleep_time: response.data.sleep_time || 'early',
        study_habit: response.data.study_habit || 'quiet',
        cleanliness: response.data.cleanliness || 'neat',
        is_smoker: response.data.is_smoker || false,
        is_visible: response.data.is_visible || false
      });
      setNeedsProfile(true);
    } catch (error) {
      console.error("Failed to fetch profile for editing", error);
      // Fallback if missing
      setNeedsProfile(true);
    }
  }

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await matchingAPI.createProfile(formData);
      await fetchMatches();
    } catch (error) {
      console.error("Failed to create profile", error);
    } finally {
      setCreating(false);
    }
  }

  const handleSayHello = async (studentId: number) => {
    try {
      await messagingAPI.createConversation(studentId);
      router.push('/messages');
    } catch (error) {
      console.error("Failed to start conversation:", error);
    }
  }

  if (loading) {
    return <CampusShell><Container><p className="py-20 text-center text-slate-500">Loading your matches...</p></Container></CampusShell>;
  }

  if (needsProfile) {
    return (
      <CampusShell>
        <Container>
          <PageIntro eyebrow="Community" title="Set up your profile" text="Answer a few questions to find the perfect roommate for you." />
          <GlassCard className="max-w-2xl">
            <form onSubmit={handleCreateProfile} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold">Campus</label>
                  <input type="text" className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.campus} onChange={e => setFormData({...formData, campus: e.target.value})} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">Course</label>
                  <input type="text" className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.course} onChange={e => setFormData({...formData, course: e.target.value})} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-semibold">Year of Study</label>
                  <input type="number" className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.year_of_study} onChange={e => setFormData({...formData, year_of_study: parseInt(e.target.value)})} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">Min Budget</label>
                  <input type="number" className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.budget_min} onChange={e => setFormData({...formData, budget_min: parseFloat(e.target.value)})} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">Max Budget</label>
                  <input type="number" className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.budget_max} onChange={e => setFormData({...formData, budget_max: parseFloat(e.target.value)})} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-semibold">Sleep Time</label>
                  <select className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.sleep_time} onChange={e => setFormData({...formData, sleep_time: e.target.value})}>
                    <option value="early">Early (before 10pm)</option>
                    <option value="late">Late (after 10pm)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">Study Habit</label>
                  <select className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.study_habit} onChange={e => setFormData({...formData, study_habit: e.target.value})}>
                    <option value="quiet">Need Quiet</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">Cleanliness</label>
                  <select className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-slate-800" value={formData.cleanliness} onChange={e => setFormData({...formData, cleanliness: e.target.value})}>
                    <option value="neat">Very Neat</option>
                    <option value="moderate">Moderate</option>
                    <option value="relaxed">Relaxed</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_visible" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" checked={formData.is_visible} onChange={e => setFormData({...formData, is_visible: e.target.checked})} />
                <label htmlFor="is_visible" className="text-sm font-medium text-slate-700 dark:text-slate-300">Allow other students to see my profile for roommate matching</label>
              </div>
              <button type="submit" disabled={creating} className="mt-4 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                {creating ? 'Saving...' : 'Find Matches'}
              </button>
            </form>
          </GlassCard>
        </Container>
      </CampusShell>
    )
  }

  return (
    <CampusShell>
      <Container>
        <PageIntro eyebrow="Community" title="Find your people" text="Roommates matched around habits, schedules and the little things that make a home feel right." action={<button className={secondaryButton}><SlidersHorizontal size={16}/> Match preferences</button>} />
        
        <GlassCard className="mb-8 flex flex-col gap-4 bg-blue-600 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-100">Your compatibility profile</p>
            <h2 className="mt-1 text-2xl font-bold">You&apos;re ready to match</h2>
          </div>
          <button onClick={handleEditProfile} className="relative z-10 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-slate-50 cursor-pointer pointer-events-auto">Update answers</button>
        </GlassCard>

        <div className="grid gap-5 lg:grid-cols-3">
          {people.length === 0 ? <p className="text-slate-500">No matches found yet.</p> : people.map(person => {
            const fullName = person.student.first_name ? `${person.student.first_name} ${person.student.last_name}` : person.student.username;
            const initials = person.student.first_name ? `${person.student.first_name[0] || ''}${person.student.last_name[0] || ''}` : person.student.username[0]?.toUpperCase();
            const isSaved = saved.includes(person.student.id);
            return (
              <GlassCard key={person.student.id} className="relative">
                <button onClick={() => setSaved(s => isSaved ? s.filter(id => id !== person.student.id) : [...s, person.student.id])} className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:text-rose-500">
                  <Heart fill={isSaved ? 'currentColor' : 'none'} size={18}/>
                </button>
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-xl font-bold text-blue-700`}>{initials}</div>
                <h3 className="mt-5 text-lg font-bold">{fullName}</h3>
                <p className="mt-1 text-sm text-slate-500">{person.course} · Year {person.year_of_study}</p>
                <p className="mt-1 text-xs text-slate-400">{person.campus}</p>
                
                <div className="mt-5 flex items-center gap-2">
                  <span className="text-2xl font-bold text-emerald-600">{person.match_score}%</span>
                  <span className="text-xs text-slate-500">compatible with you</span>
                </div>
                
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Check size={12} className="mr-1 inline text-emerald-500"/>
                    {person.sleep_time === 'early' ? 'Early riser' : 'Late night'}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Check size={12} className="mr-1 inline text-emerald-500"/>
                    {person.cleanliness === 'neat' ? 'Very Clean' : person.cleanliness === 'moderate' ? 'Moderate Clean' : 'Relaxed'}
                  </span>
                </div>
                
                <button onClick={() => handleSayHello(person.student.id)} className="mt-6 w-full rounded-xl border border-blue-200 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 dark:border-blue-900 dark:hover:bg-blue-950/30">
                  Say hello
                </button>
              </GlassCard>
            )
          })}
        </div>
      </Container>
    </CampusShell>
  )
}
