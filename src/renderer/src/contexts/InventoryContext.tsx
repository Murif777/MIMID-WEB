import React, { createContext, useContext, useState, useEffect } from 'react'

export interface Product {
  id: string
  reference: string
  healthReg: string
  barCode: string
  name: string
  description: string
  category: string
  presentationType: string
  dose: string
  expirationDate: string
  lote: string
  prescription: boolean
  soldType: string
  manufacturer: string
  storageConditions: string
  ubication: string
  supplier: string
  lastPurchase: string
  lastSale: string
  purchasePrice: number
  salePrice: number
  stock: number
  foto: string
  minStock: number
  createdAt: string
}

export interface User {
  id: string
  firstName: string
  lastName: string
  phone: string
  photo: string
  password: string
  role: 'ADMIN' | 'USER'
  createdAt: string
}

export interface Notification {
  id: string
  message: string
  timestamp: string
  read: boolean
  type: 'low_stock' | 'expired' | 'expiring'
}

interface InventoryContextType {
  products: Product[]
  users: User[]
  notifications: Notification[]
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void
  updateProduct: (id: string, product: Partial<Product>) => void
  deleteProduct: (id: string) => void
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void
  updateUser: (id: string, user: Partial<User>) => void
  deleteUser: (id: string) => void
  markNotificationRead: (id: string) => void
  getLowStockProducts: () => Product[]
  getExpiredProducts: () => Product[]
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined)

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      reference: 'MED001',
      healthReg: 'INVIMA-2024-001',
      barCode: '7891234567890',
      name: 'Acetaminofén 500mg',
      description: 'Analgésico y antipirético para el alivio del dolor y la fiebre',
      category: 'Analgésicos',
      presentationType: 'Tabletas',
      dose: '500mg',
      expirationDate: '2025-12-31',
      lote: 'LOT2024001',
      prescription: false,
      soldType: 'Unidad',
      manufacturer: 'Laboratorios Farmacol',
      storageConditions: 'Lugar seco y fresco, temperatura ambiente',
      ubication: 'Estante A1-B2',
      supplier: 'Distribuidora Médica S.A.',
      lastPurchase: '2024-01-15',
      lastSale: '2024-01-20',
      purchasePrice: 150,
      salePrice: 250,
      stock: 45,
      foto: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400',
      minStock: 20,
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      reference: 'MED002',
      healthReg: 'INVIMA-2024-002',
      barCode: '7891234567891',
      name: 'Ibuprofeno 400mg',
      description: 'Antiinflamatorio no esteroideo (AINE) para dolor e inflamación',
      category: 'Antiinflamatorios',
      presentationType: 'Cápsulas',
      dose: '400mg',
      expirationDate: '2025-06-30',
      lote: 'LOT2024002',
      prescription: false,
      soldType: 'Caja',
      manufacturer: 'Laboratorios Genfar',
      storageConditions: 'Lugar seco, proteger de la luz',
      ubication: 'Estante A2-C1',
      supplier: 'Distribuidora Médica S.A.',
      lastPurchase: '2024-01-10',
      lastSale: '2024-01-18',
      purchasePrice: 180,
      salePrice: 300,
      stock: 15,
      foto: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400',
      minStock: 25,
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: '3',
      reference: 'MED003',
      healthReg: 'INVIMA-2024-003',
      barCode: '7891234567892',
      name: 'Amoxicilina 500mg',
      description: 'Antibiótico betalactámico para infecciones bacterianas',
      category: 'Antibióticos',
      presentationType: 'Cápsulas',
      dose: '500mg',
      expirationDate: '2024-03-15',
      lote: 'LOT2024003',
      prescription: true,
      soldType: 'Caja',
      manufacturer: 'Laboratorios Biosalud',
      storageConditions: 'Refrigeración 2-8°C',
      ubication: 'Nevera Sector B',
      supplier: 'Farmacéutica Nacional',
      lastPurchase: '2023-12-01',
      lastSale: '2024-01-05',
      purchasePrice: 450,
      salePrice: 680,
      stock: 8,
      foto: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=400',
      minStock: 15,
      createdAt: '2023-12-01T00:00:00Z'
    },
    {
      id: '4',
      reference: 'MED004',
      healthReg: 'INVIMA-2024-004',
      barCode: '7891234567893',
      name: 'Omeprazol 20mg',
      description: 'Inhibidor de la bomba de protones para problemas gástricos',
      category: 'Gastroenterología',
      presentationType: 'Cápsulas',
      dose: '20mg',
      expirationDate: '2025-08-20',
      lote: 'LOT2024004',
      prescription: false,
      soldType: 'Unidad',
      manufacturer: 'Laboratorios Tecnoquímicas',
      storageConditions: 'Lugar seco, temperatura ambiente',
      ubication: 'Estante B1-A3',
      supplier: 'Distribuidora Médica S.A.',
      lastPurchase: '2024-01-08',
      lastSale: '2024-01-22',
      purchasePrice: 320,
      salePrice: 480,
      stock: 32,
      foto: 'https://images.unsplash.com/photo-1471864190340-a93686ef7da6?w=400',
      minStock: 20,
      createdAt: '2024-01-01T00:00:00Z'
    }
  ])

  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      firstName: 'Ana María',
      lastName: 'González Rodríguez',
      phone: '+57 300 123 4567',
      photo: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
      password: 'admin123',
      role: 'ADMIN',
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      firstName: 'Carlos Eduardo',
      lastName: 'Martínez López',
      phone: '+57 301 987 6543',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      password: 'user123',
      role: 'USER',
      createdAt: '2024-01-02T00:00:00Z'
    },
    {
      id: '3',
      firstName: 'María José',
      lastName: 'Hernández Silva',
      phone: '+57 302 456 7890',
      photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      password: 'user456',
      role: 'USER',
      createdAt: '2024-01-03T00:00:00Z'
    }
  ])

  const [notifications, setNotifications] = useState<Notification[]>([])

  const generateNotifications = () => {
    const newNotifications: Notification[] = []

    products.forEach((product) => {
      if (product.stock <= product.minStock) {
        newNotifications.push({
          id: `low-stock-${product.id}`,
          message: `Stock bajo: ${product.name} (${product.stock} restantes)`,
          timestamp: new Date().toISOString(),
          read: false,
          type: 'low_stock'
        })
      }

      const expirationDate = new Date(product.expirationDate)
      const now = new Date()
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

      if (expirationDate <= now) {
        newNotifications.push({
          id: `expired-${product.id}`,
          message: `Producto vencido: ${product.name} (Lote: ${product.lote})`,
          timestamp: new Date().toISOString(),
          read: false,
          type: 'expired'
        })
      } else if (expirationDate <= thirtyDaysFromNow) {
        newNotifications.push({
          id: `expiring-${product.id}`,
          message: `Próximo a vencer: ${product.name} (${expirationDate.toLocaleDateString()})`,
          timestamp: new Date().toISOString(),
          read: false,
          type: 'expiring'
        })
      }
    })

    setNotifications(newNotifications)
  }

  useEffect(() => {
    generateNotifications()
  }, [products])

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const addProduct = (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...productData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    setProducts((prev) => [...prev, newProduct])
  }

  const updateProduct = (id: string, productData: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((product) => (product.id === id ? { ...product, ...productData } : product))
    )
  }

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((product) => product.id !== id))
  }

  const addUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    setUsers((prev) => [...prev, newUser])
  }

  const updateUser = (id: string, userData: Partial<User>) => {
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, ...userData } : user)))
  }

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((user) => user.id !== id))
  }

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    )
  }

  const getLowStockProducts = () => {
    return products.filter((product) => product.stock <= product.minStock)
  }

  const getExpiredProducts = () => {
    const now = new Date()
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    return products.filter((product) => {
      const expirationDate = new Date(product.expirationDate)
      return expirationDate <= thirtyDaysFromNow
    })
  }

  return (
    <InventoryContext.Provider
      value={{
        products,
        users,
        notifications,
        addProduct,
        updateProduct,
        deleteProduct,
        addUser,
        updateUser,
        deleteUser,
        markNotificationRead,
        getLowStockProducts,
        getExpiredProducts
      }}
    >
      {children}
    </InventoryContext.Provider>
  )
}

export function useInventory() {
  const context = useContext(InventoryContext)
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider')
  }
  return context
}
