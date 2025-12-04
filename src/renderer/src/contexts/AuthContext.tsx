import React, { createContext, useContext, useState, useEffect } from 'react'

interface User {
  id: string // Cédula del usuario
  firstName: string
  lastName: string
  phone: string
  photo?: string // Base64 string o URL
  role: 'ADMIN' | 'USER'
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (cedula: string, password: string) => Promise<boolean>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Extender el tipo global de Window para incluir ipcHandler
declare global {
  interface Window {
    ipcHandler: {
      // Métodos de usuarios
      getUsuarios: () => Promise<any[]>
      getUsuario: (id: string) => Promise<any | null>
      insertUsuario: (usuario: any) => Promise<boolean>
      updateUsuario: (id: string, usuario: any) => Promise<boolean>
      deleteUsuario: (id: string) => Promise<boolean>
      authenticateUser: (id: string, password: string) => Promise<any | null>
      initializeDefaultUsers: () => Promise<void>
    }
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Inicializar usuarios por defecto al cargar
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Inicializar usuarios por defecto
        await window.ipcHandler.initializeDefaultUsers()
        setLoading(false)
      } catch (error) {
        console.error('Error initializing auth:', error)
        setLoading(false)
      }
    }

    if (window.ipcHandler) {
      initializeAuth()
    } else {
      // Si no hay ipcHandler (modo desarrollo), usar datos mock
      setLoading(false)
    }
  }, [])

  const login = async (cedula: string, password: string): Promise<boolean> => {
    try {
      setLoading(true)

      if (window.ipcHandler) {
        // Usar base de datos real
        const authenticatedUser = await window.ipcHandler.authenticateUser(cedula, password)

        if (authenticatedUser) {
          const userWithoutPassword = {
            id: authenticatedUser.Id,
            firstName: authenticatedUser.FirstName,
            lastName: authenticatedUser.LastName,
            phone: authenticatedUser.Phone || '',
            photo: authenticatedUser.Photo
              ? `data:image/jpeg;base64,${authenticatedUser.Photo}`
              : undefined,
            role: authenticatedUser.Role as 'ADMIN' | 'USER'
          }

          setUser(userWithoutPassword)
          return true
        }
      } else {
        // Fallback para desarrollo sin Electron
        const mockUsers = [
          {
            id: 'admin',
            firstName: 'Administrador',
            lastName: 'Sistema',
            phone: '+57 300 000 0000',
            password: 'admin123',
            role: 'ADMIN' as const
          },
          {
            id: '12345678',
            firstName: 'Usuario',
            lastName: 'Demo',
            phone: '+57 301 111 1111',
            password: 'user123',
            role: 'USER' as const
          }
        ]

        const foundUser = mockUsers.find((u) => u.id === cedula && u.password === password)

        if (foundUser) {
          const { password: _, ...userWithoutPassword } = foundUser
          setUser(userWithoutPassword)
          return true
        }
      }

      return false
    } catch (error) {
      console.error('Login error:', error)
      return false
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
