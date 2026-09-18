'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Route guard hook — must be called inside a 'use client' page component.
 *
 * @param requiredRole  If supplied, the stored user's role must match;
 *                      otherwise any authenticated user is accepted.
 *
 * Redirects to /login when:
 *  - No access token is found in localStorage
 *  - A requiredRole is given and the stored user's role doesn't match
 */
export function useRequireAuth(
  requiredRole?: 'student' | 'landlord' | 'admin'
) {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      router.replace('/login')
      return
    }

    if (requiredRole) {
      try {
        const userStr = localStorage.getItem('user')
        if (userStr) {
          const user = JSON.parse(userStr)
          if (user.role !== requiredRole) {
            router.replace('/login')
          }
        } else {
          // Token exists but no user object stored — send to login to refresh
          router.replace('/login')
        }
      } catch {
        router.replace('/login')
      }
    }
  }, [router, requiredRole])
}
