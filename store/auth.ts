import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  createdAt: string
  preferences: {
    subscribeToNewsletter: boolean
  }
}

export interface Session {
  userId: string
  email: string
  loginTime: string
  rememberMe: boolean
}

interface AuthState {
  user: User | null
  session: Session | null
  isAuthenticated: boolean
  isLoading: boolean
  
  // Actions
  login: (user: User, session: Session) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
  checkAuth: () => void
  setLoading: (loading: boolean) => void
}

const initialState = {
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: false
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      login: (user: User, session: Session) => {
        set({
          user,
          session,
          isAuthenticated: true,
          isLoading: false
        })
      },
      
      logout: () => {
        // Clear localStorage
        localStorage.removeItem('iqra_user')
        localStorage.removeItem('iqra_session')
        
        set({
          user: null,
          session: null,
          isAuthenticated: false,
          isLoading: false
        })
      },
      
      updateUser: (updates: Partial<User>) => {
        const state = get()
        if (state.user) {
          const updatedUser = { ...state.user, ...updates }
          set({ user: updatedUser })
          
          // Update localStorage
          localStorage.setItem('iqra_user', JSON.stringify(updatedUser))
        }
      },
      
      checkAuth: () => {
        set({ isLoading: true })
        
        try {
          const userData = localStorage.getItem('iqra_user')
          const sessionData = localStorage.getItem('iqra_session')
          
          if (userData && sessionData) {
            const user = JSON.parse(userData)
            const session = JSON.parse(sessionData)
            
            // Check if session is still valid (not expired)
            const sessionAge = Date.now() - new Date(session.loginTime).getTime()
            const maxAge = session.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000 // 30 days or 1 day
            
            if (sessionAge < maxAge) {
              set({
                user,
                session,
                isAuthenticated: true,
                isLoading: false
              })
            } else {
              // Session expired
              get().logout()
            }
          } else {
            set({
              user: null,
              session: null,
              isAuthenticated: false,
              isLoading: false
            })
          }
        } catch (error) {
          console.error('Error checking auth:', error)
          get().logout()
        }
      },
      
      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      }
    }),
    {
      name: 'iqra-auth',
      partialize: (state) => ({
        user: state.user,
        session: state.session,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)
