import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useAuth } from '../contexts/AuthContext'
import { useInventory } from '../contexts/InventoryContext'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from './ui/dialog'
import { Bell, User, AlertTriangle, Phone, Shield } from 'lucide-react'

export function Header() {
  const { user } = useAuth()
  const { notifications, markNotificationRead } = useInventory()
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  const unreadNotifications = notifications.filter((n) => !n.read)

  const handleNotificationClick = (notificationId: string) => {
    markNotificationRead(notificationId)
  }

  // Variantes de animación para las notificaciones
  const notificationVariants = {
    hidden: { opacity: 0, x: 20, scale: 0.8 },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 200,
        damping: 20
      }
    },
    exit: {
      opacity: 0,
      x: -20,
      scale: 0.8,
      transition: { duration: 0.2 }
    }
  }

  const bellVariants = {
    idle: { rotate: 0 },
    ring: {
      rotate: [0, -10, 10, -10, 10, 0],
      transition: {
        duration: 0.6,
        ease: 'easeInOut' as const
      }
    }
  }

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <motion.div
        className="flex items-center space-x-4"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' as const }}
      >
        <h1 className="text-xl text-gray-800">Sistema de Inventario</h1>
      </motion.div>

      <div className="flex items-center space-x-4">
        {/* Notificaciones con animaciones */}
        <Popover open={showNotifications} onOpenChange={setShowNotifications}>
          <PopoverTrigger asChild>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="ghost" size="sm" className="relative">
                <motion.div
                  variants={bellVariants}
                  animate={unreadNotifications.length > 0 ? 'ring' : 'idle'}
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                </motion.div>
                <AnimatePresence>
                  {unreadNotifications.length > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{
                        type: 'spring' as const,
                        stiffness: 300,
                        damping: 15
                      }}
                      className="absolute -top-1 -right-1"
                    >
                      <Badge
                        variant="destructive"
                        className="px-1 min-w-[18px] h-[18px] text-xs flex items-center justify-center animate-pulse"
                      >
                        {unreadNotifications.length}
                      </Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="end">
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-4 border-b">
                <h3 className="font-medium">Notificaciones</h3>
                {unreadNotifications.length > 0 && (
                  <p className="text-sm text-gray-500">{unreadNotifications.length} sin leer</p>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <motion.div
                    className="p-4 text-center text-gray-500"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    No hay notificaciones
                  </motion.div>
                ) : (
                  <AnimatePresence>
                    {notifications.slice(0, 10).map((notification, index) => (
                      <motion.div
                        key={notification.id}
                        variants={notificationVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{ delay: index * 0.05 }}
                        className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors duration-200 ${
                          !notification.read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                        }`}
                        onClick={() => handleNotificationClick(notification.id)}
                        whileHover={{ backgroundColor: 'rgb(249 250 251)' }}
                      >
                        <div className="flex items-start space-x-3">
                          <motion.div
                            initial={{ rotate: 0 }}
                            animate={{ rotate: !notification.read ? 360 : 0 }}
                            transition={{ duration: 0.5 }}
                          >
                            <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                          </motion.div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-800">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(notification.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </motion.div>
          </PopoverContent>
        </Popover>

        {/* Usuario con animaciones mejoradas */}
        <Dialog open={showUserProfile} onOpenChange={setShowUserProfile}>
          <DialogTrigger asChild>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="ghost"
                className="flex items-center space-x-2 hover:bg-gray-100 transition-colors duration-200"
              >
                <motion.div
                  className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center overflow-hidden"
                  whileHover={{
                    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)'
                  }}
                  transition={{ duration: 0.2 }}
                >
                  {user?.photo ? (
                    <img
                      src={user.photo}
                      alt={`${user.firstName} ${user.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-white" />
                  )}
                </motion.div>
                <motion.div
                  className="text-left hidden md:block"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-sm text-gray-800">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
                </motion.div>
              </Button>
            </motion.div>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' as const }}
            >
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <motion.div
                    className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center overflow-hidden"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    {user?.photo ? (
                      <img
                        src={user.photo}
                        alt={`${user.firstName} ${user.lastName}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-white" />
                    )}
                  </motion.div>
                  <span>Perfil de Usuario</span>
                </DialogTitle>
                <DialogDescription>
                  Información detallada del usuario actual y permisos del sistema.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Información personal con animaciones escalonadas */}
                <div className="space-y-4">
                  {[
                    {
                      icon: User,
                      label: 'Nombre completo',
                      value: `${user?.firstName} ${user?.lastName}`
                    },
                    { icon: Phone, label: 'Teléfono', value: user?.phone },
                    {
                      icon: Shield,
                      label: 'Rol en el sistema',
                      value: user?.role === 'ADMIN' ? 'Administrador' : 'Usuario'
                    }
                  ].map((item, index) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.3 }}
                      className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                      whileHover={{ scale: 1.01 }}
                    >
                      <item.icon className="w-5 h-5 text-gray-600" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-500">{item.label}</p>
                        <p className="font-medium">{item.value}</p>
                      </div>
                      {item.label === 'Rol en el sistema' && (
                        <Badge
                          variant={user?.role === 'ADMIN' ? 'default' : 'secondary'}
                          className={user?.role === 'ADMIN' ? 'bg-blue-600' : ''}
                        >
                          {user?.role}
                        </Badge>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Información del sistema */}
                <motion.div
                  className="border-t pt-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <h4 className="font-medium text-gray-800 mb-3">Información de la sesión</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Estado:</span>
                      <Badge variant="outline" className="text-green-600 border-green-300">
                        Activo
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Último acceso:</span>
                      <span className="text-sm">{new Date().toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">ID de usuario:</span>
                      <span className="text-sm font-mono text-gray-600">{user?.id}</span>
                    </div>
                  </div>
                </motion.div>

                {/* Permisos y capacidades */}
                {user?.role === 'ADMIN' && (
                  <motion.div
                    className="border-t pt-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.3 }}
                  >
                    <h4 className="font-medium text-gray-800 mb-3">Permisos de administrador</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        'Gestionar productos',
                        'Gestionar usuarios',
                        'Ver reportes',
                        'Configuración'
                      ].map((permission, index) => (
                        <motion.div
                          key={permission}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.6 + index * 0.05, duration: 0.2 }}
                          className="flex items-center space-x-2"
                        >
                          <motion.div
                            className="w-2 h-2 bg-green-500 rounded-full"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{
                              repeat: Infinity,
                              duration: 2,
                              delay: index * 0.2
                            }}
                          />
                          <span className="text-sm">{permission}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              <motion.div
                className="flex justify-end pt-4 border-t"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.3 }}
              >
                <Button variant="outline" onClick={() => setShowUserProfile(false)}>
                  Cerrar
                </Button>
              </motion.div>
            </motion.div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  )
}
