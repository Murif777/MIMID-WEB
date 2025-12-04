import { JSX, useState } from 'react'
import { motion, AnimatePresence, Transition, Variants } from 'framer-motion'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { InventoryProvider } from './contexts/InventoryContext'
import { Login } from './components/Login'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './components/Dashboard'
import { ProductList } from './components/ProductList'
import { SalesView } from './components/SalesView'
import { UserManagement } from './components/UserManagement'
import { Reports } from './components/Reports'
import { Toaster } from './components/ui/sonner'

// Variantes de animación para las transiciones de contenido
const pageVariants: Variants = {
  initial: {
    opacity: 0,
    x: 20,
    scale: 0.98
  },
  in: {
    opacity: 1,
    x: 0,
    scale: 1
  },
  out: {
    opacity: 0,
    x: -20,
    scale: 0.98
  }
}

const pageTransition: Transition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.4
}

// Variantes de animación para el login
const loginVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20
  },
  in: {
    opacity: 1,
    y: 0
  }
}

function AppContent() {
  const { isAuthenticated, user } = useAuth()
  const [activeSection, setActiveSection] = useState('dashboard')

  if (!isAuthenticated) {
    return (
      <motion.div
        initial="initial"
        animate="in"
        variants={loginVariants}
        transition={{ duration: 0.6, ease: 'easeOut' } as Transition}
      >
        <Login />
      </motion.div>
    )
  }

  const renderContent = () => {
    const components: Record<string, JSX.Element> = {
      dashboard: <Dashboard />,
      products: user?.role === 'ADMIN' ? <ProductList /> : <SalesView />,
      users: user?.role === 'ADMIN' ? <UserManagement /> : <Dashboard />,
      reports: user?.role === 'ADMIN' ? <Reports /> : <Dashboard />
    }

    return components[activeSection] || <Dashboard />
  }

  return (
    <motion.div
      className="h-screen bg-gray-50 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 } as Transition}
    >
      {/* Sidebar fija */}
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />

      {/* Contenido principal con margen izquierdo para la sidebar */}
      <motion.div
        className="ml-64 h-full flex flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 } as Transition}
      >
        {/* Header con animación de entrada */}
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={
            {
              delay: 0.6,
              duration: 0.5,
              ease: 'easeOut'
            } as Transition
          }
        >
          <Header />
        </motion.div>

        {/* Contenido principal con transiciones animadas */}
        <main className="flex-1 overflow-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </motion.div>

      <Toaster position="top-right" />
    </motion.div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <InventoryProvider>
        <AppContent />
      </InventoryProvider>
    </AuthProvider>
  )
}
