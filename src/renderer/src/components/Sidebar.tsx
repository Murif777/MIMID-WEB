//import React from 'react'
import { motion } from 'motion/react'
import { useAuth } from '../contexts/AuthContext'
import { Button } from './ui/button'
//import { Separator } from './ui/separator'
import { Package, Users, BarChart3, Home, LogOut, ShoppingCart } from 'lucide-react'

interface SidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

export function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const { user, logout } = useAuth()

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, adminOnly: false },
    {
      id: 'products',
      label: user?.role === 'ADMIN' ? 'Productos' : 'Ventas',
      icon: user?.role === 'ADMIN' ? Package : ShoppingCart,
      adminOnly: false
    },
    { id: 'users', label: 'Usuarios', icon: Users, adminOnly: true },
    { id: 'reports', label: 'Reportes', icon: BarChart3, adminOnly: true }
  ]

  const filteredItems = menuItems.filter((item) => !item.adminOnly || user?.role === 'ADMIN')

  return (
    <motion.aside
      className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white h-screen flex flex-col fixed left-0 top-0 z-50"
      initial={{ x: -256, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 100,
        damping: 25,
        duration: 0.6
      }}
    >
      {/* Header */}
      <motion.div
        className="p-6 border-b border-slate-700 flex-shrink-0"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <div className="flex items-center space-x-3">
          <motion.div
            className="w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg flex items-center justify-center"
            whileHover={{
              rotate: 360,
              scale: 1.1
            }}
            transition={{ duration: 0.6 }}
          >
            <Package className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h2 className="text-lg">Droguería</h2>
            <p className="text-sm text-blue-200">Sistema de Inventario</p>
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-2">
          <motion.h3
            className="text-xs uppercase tracking-wider text-gray-400 px-2 mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Menú Principal
          </motion.h3>

          {filteredItems.map((item, index) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.5 + index * 0.1,
                  duration: 0.3,
                  ease: 'easeOut'
                }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                className="relative"
              >
                <Button
                  variant="ghost"
                  className={`w-full justify-start h-11 transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg'
                      : 'text-gray-300 hover:text-white hover:bg-slate-700'
                  }`}
                  onClick={() => onSectionChange(item.id)}
                >
                  <motion.div
                    className="mr-3"
                    whileHover={{ rotate: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon className="w-4 h-4" />
                  </motion.div>
                  <span>{item.label}</span>

                  {/* Indicador activo */}
                  {isActive && (
                    <motion.div
                      className="ml-auto w-2 h-2 bg-white rounded-full"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 20
                      }}
                    />
                  )}
                </Button>
              </motion.div>
            )
          })}
        </div>
      </nav>

      {/* Footer */}
      <motion.div
        className="p-4 border-t border-slate-700 flex-shrink-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="ghost"
            className="w-full justify-start h-11 text-red-300 hover:text-red-200 hover:bg-red-900/20 transition-colors duration-200"
            onClick={logout}
          >
            <motion.div className="mr-3" whileHover={{ rotate: 15 }} transition={{ duration: 0.2 }}>
              <LogOut className="w-4 h-4" />
            </motion.div>
            Cerrar Sesión
          </Button>
        </motion.div>
      </motion.div>
    </motion.aside>
  )
}
