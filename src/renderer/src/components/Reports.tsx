import { useState } from 'react'
import { useInventory } from '../contexts/InventoryContext'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Package,
  Calendar,
  Download,
  DollarSign,
  Eye,
  ShoppingCart,
  History,
  FileText,
  Filter,
  Printer,
  User
} from 'lucide-react'
interface Sale {
  id: number
  date: string
  product: string
  quantity: number
  price: number
  customer: string
  total: number
  cashier: string
  cashierId: string
}

export function Reports() {
  const { products, getLowStockProducts } = useInventory()
  //getExpiredProducts
  const [selectedPeriod, setSelectedPeriod] = useState('30')
  const [showCriticalProducts, setShowCriticalProducts] = useState(false)
  const [showExpiringProducts, setShowExpiringProducts] = useState(false)

  // Datos para gráficos
  const categoryData = [...new Set(products.map((p) => p.category))].map((category) => {
    const categoryProducts = products.filter((p) => p.category === category)
    return {
      name: category,
      products: categoryProducts.length,
      stock: categoryProducts.reduce((sum, p) => sum + p.stock, 0),
      value: categoryProducts.reduce((sum, p) => sum + p.salePrice * p.stock, 0),
      lowStock: categoryProducts.filter((p) => p.stock <= p.minStock).length
    }
  })

  const stockStatusData = [
    {
      name: 'Stock Normal',
      value: products.filter((p) => p.stock > p.minStock).length,
      color: '#22c55e'
    },
    {
      name: 'Stock Bajo',
      value: products.filter((p) => p.stock <= p.minStock && p.stock > 0).length,
      color: '#f59e0b'
    },
    { name: 'Sin Stock', value: products.filter((p) => p.stock === 0).length, color: '#ef4444' }
  ]

  const monthlyData = [
    { month: 'Ene', ventas: 45000, stock: 1200, transacciones: 120 },
    { month: 'Feb', ventas: 52000, stock: 1350, transacciones: 145 },
    { month: 'Mar', ventas: 48000, stock: 1100, transacciones: 135 },
    { month: 'Abr', ventas: 61000, stock: 1450, transacciones: 165 },
    { month: 'May', ventas: 55000, stock: 1300, transacciones: 150 },
    { month: 'Jun', ventas: 67000, stock: 1500, transacciones: 180 }
  ]

  // Historial de ventas actualizado con datos del usuario
  const salesHistory: Sale[] = [
    {
      id: 1,
      date: '2024-01-25',
      product: 'Acetaminofén 500mg',
      quantity: 2,
      price: 500,
      customer: 'Cliente Regular',
      total: 1000,
      cashier: 'María García',
      cashierId: 'USR001'
    },
    {
      id: 2,
      date: '2024-01-25',
      product: 'Ibuprofeno 400mg',
      quantity: 1,
      price: 300,
      customer: 'María González',
      total: 300,
      cashier: 'Carlos Pérez',
      cashierId: 'USR002'
    },
    {
      id: 3,
      date: '2024-01-24',
      product: 'Omeprazol 20mg',
      quantity: 3,
      price: 480,
      customer: 'Carlos Ruiz',
      total: 1440,
      cashier: 'Ana López',
      cashierId: 'USR003'
    },
    {
      id: 4,
      date: '2024-01-24',
      product: 'Acetaminofén 500mg',
      quantity: 1,
      price: 250,
      customer: 'Ana López',
      total: 250,
      cashier: 'María García',
      cashierId: 'USR001'
    },
    {
      id: 5,
      date: '2024-01-23',
      product: 'Amoxicilina 500mg',
      quantity: 2,
      price: 680,
      customer: 'Pedro Martín',
      total: 1360,
      cashier: 'Carlos Pérez',
      cashierId: 'USR002'
    },
    {
      id: 6,
      date: '2024-01-23',
      product: 'Ibuprofeno 400mg',
      quantity: 4,
      price: 300,
      customer: 'Lucía Torres',
      total: 1200,
      cashier: 'Ana López',
      cashierId: 'USR003'
    },
    {
      id: 7,
      date: '2024-01-22',
      product: 'Omeprazol 20mg',
      quantity: 2,
      price: 480,
      customer: 'Roberto Silva',
      total: 960,
      cashier: 'María García',
      cashierId: 'USR001'
    },
    {
      id: 8,
      date: '2024-01-22',
      product: 'Acetaminofén 500mg',
      quantity: 5,
      price: 250,
      customer: 'Carmen Díaz',
      total: 1250,
      cashier: 'Carlos Pérez',
      cashierId: 'USR002'
    }
  ]

  const lowStockProducts = getLowStockProducts()
  //const expiredProducts = getExpiredProducts()
  const totalValue = products.reduce((sum, product) => sum + product.salePrice * product.stock, 0)
  const expiringSoon = products.filter((p) => {
    const expirationDate = new Date(p.expirationDate)
    const today = new Date()
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
    return expirationDate <= thirtyDaysFromNow && expirationDate > today
  })

  const printInvoice = (sale: Sale) => {
    // Crear una ventana nueva para imprimir
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Factura ${sale.id}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
              .info { margin: 20px 0; }
              .details { margin: 20px 0; }
              table { width: 100%; border-collapse: collapse; }
              th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
              th { background-color: #f2f2f2; }
              .total { font-weight: bold; font-size: 1.2em; text-align: right; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>DROGUERÍA</h1>
              <p>Sistema de Inventario</p>
              <p>Factura No. ${sale.id}</p>
            </div>
            
            <div class="info">
              <div style="display: flex; justify-content: space-between;">
                <div>
                  <p><strong>Cliente:</strong> ${sale.customer}</p>
                  <p><strong>Fecha:</strong> ${new Date(sale.date).toLocaleString()}</p>
                </div>
                <div>
                  <p><strong>Vendedor:</strong> ${sale.cashier}</p>
                  <p><strong>ID Vendedor:</strong> ${sale.cashierId}</p>
                </div>
              </div>
            </div>
            
            <div class="details">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio Unitario</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>${sale.product}</td>
                    <td>${sale.quantity}</td>
                    <td>$${sale.price.toLocaleString()}</td>
                    <td>$${sale.total.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div class="total">
              <p>Total: $${sale.total.toLocaleString()}</p>
            </div>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <div className="p-6 space-y-8 bg-gradient-to-br from-gray-50 to-blue-50 min-h-full">
      {/* Header mejorado */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-blue-100">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl text-gray-900 mb-2">📊 Reportes y Análisis</h1>
            <p className="text-gray-600 text-lg">
              Métricas completas y estadísticas del inventario
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              className="border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="h-9 px-3 rounded-md border border-blue-300 bg-white text-sm focus:border-blue-500"
            >
              <option value="7">Últimos 7 días</option>
              <option value="30">Últimos 30 días</option>
              <option value="90">Últimos 90 días</option>
              <option value="365">Último año</option>
            </select>
          </div>
        </div>
      </div>

      {/* Métricas principales mejoradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Valor Total Inventario</CardTitle>
            <DollarSign className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalValue.toLocaleString()}</div>
            <p className="text-xs opacity-80 mt-1">+12% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card
          className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg cursor-pointer hover:scale-105 transition-transform"
          onClick={() => setShowCriticalProducts(!showCriticalProducts)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Productos Críticos</CardTitle>
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 opacity-80" />
              <Eye className="h-4 w-4 opacity-70" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{lowStockProducts.length}</div>
            <p className="text-xs opacity-80 mt-1">Click para ver detalles</p>
          </CardContent>
        </Card>

        <Card
          className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-0 shadow-lg cursor-pointer hover:scale-105 transition-transform"
          onClick={() => setShowExpiringProducts(!showExpiringProducts)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Por Vencer</CardTitle>
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 opacity-80" />
              <Eye className="h-4 w-4 opacity-70" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{expiringSoon.length}</div>
            <p className="text-xs opacity-80 mt-1">Click para ver detalles</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Categorías Activas</CardTitle>
            <Package className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{categoryData.length}</div>
            <p className="text-xs opacity-80 mt-1">{products.length} productos total</p>
          </CardContent>
        </Card>
      </div>

      {/* Productos críticos expandibles */}
      {showCriticalProducts && (
        <Card className="shadow-lg border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
          <CardHeader className="bg-gradient-to-r from-orange-100 to-red-100 rounded-t-lg">
            <CardTitle className="flex items-center justify-between text-orange-900">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Productos con Stock Crítico
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowCriticalProducts(false)}>
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Stock Actual</TableHead>
                    <TableHead>Stock Mínimo</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStockProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-red-600 font-bold">{product.stock}</TableCell>
                      <TableCell>{product.minStock}</TableCell>
                      <TableCell>
                        <Badge variant="destructive">Crítico</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Productos próximos a vencer expandibles */}
      {showExpiringProducts && (
        <Card className="shadow-lg border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
          <CardHeader className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-t-lg">
            <CardTitle className="flex items-center justify-between text-yellow-900">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Productos Próximos a Vencer
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowExpiringProducts(false)}>
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Lote</TableHead>
                    <TableHead>Vencimiento</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Días Restantes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expiringSoon.map((product) => {
                    const daysUntilExpiration = Math.ceil(
                      (new Date(product.expirationDate).getTime() - new Date().getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.lote}</TableCell>
                        <TableCell>
                          {new Date(product.expirationDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{product.stock}</TableCell>
                        <TableCell>
                          <Badge
                            variant={daysUntilExpiration <= 7 ? 'destructive' : 'outline'}
                            className={
                              daysUntilExpiration <= 7 ? '' : 'text-yellow-600 border-yellow-300'
                            }
                          >
                            {daysUntilExpiration} días
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 bg-white shadow-sm">
          <TabsTrigger value="sales" className="flex items-center space-x-2">
            <ShoppingCart className="w-4 h-4" />
            <span>Ventas</span>
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center space-x-2">
            <Package className="w-4 h-4" />
            <span>Inventario</span>
          </TabsTrigger>
          <TabsTrigger value="categories" className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>Categorías</span>
          </TabsTrigger>
          <TabsTrigger value="alerts" className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Alertas</span>
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4" />
            <span>Tendencias</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-6">
          <Card className="shadow-sm border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <History className="w-5 h-5 text-blue-500 mr-2" />
                  Historial de Ventas
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    Filtrar
                  </Button>
                  <Button variant="outline" size="sm">
                    <FileText className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Vendedor</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Precio Unit.</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salesHistory.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>{new Date(sale.date).toLocaleDateString()}</TableCell>
                        <TableCell className="font-medium">{sale.product}</TableCell>
                        <TableCell>{sale.customer}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4 text-gray-500" />
                            <div>
                              <p className="font-medium text-sm">{sale.cashier}</p>
                              <p className="text-xs text-gray-500">{sale.cashierId}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell>${sale.price.toLocaleString()}</TableCell>
                        <TableCell className="font-bold text-green-600">
                          ${sale.total.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => printInvoice(sale)}
                            className="hover:bg-blue-50"
                          >
                            <Printer className="w-4 h-4 mr-1" />
                            Imprimir
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="mt-6 flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                <span className="font-medium">Total ventas período:</span>
                <span className="text-2xl font-bold text-green-600">
                  ${salesHistory.reduce((sum, sale) => sum + sale.total, 0).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-blue-100">
            <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 text-green-500 mr-2" />
                Ventas por Mes
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                  <Bar dataKey="ventas" fill="#10b981" name="Ventas ($)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-sm border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
                <CardTitle>Estado del Stock</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stockStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stockStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-blue-100">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-t-lg">
                <CardTitle>Valor por Categoría</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <Card className="shadow-sm border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
              <CardTitle>Análisis por Categorías</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="products" fill="#3b82f6" name="Productos" />
                  <Bar yAxisId="right" dataKey="stock" fill="#10b981" name="Stock Total" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryData.map((category) => (
              <Card key={category.name} className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-lg">
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 p-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Productos:</span>
                    <span className="font-medium">{category.products}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Stock Total:</span>
                    <span className="font-medium">{category.stock} unidades</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Valor:</span>
                    <span className="font-medium">${category.value.toLocaleString()}</span>
                  </div>
                  {category.lowStock > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stock Bajo:</span>
                      <Badge variant="destructive">{category.lowStock}</Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-sm border-orange-200">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 rounded-t-lg">
                <CardTitle className="flex items-center text-orange-600">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Productos con Stock Bajo
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {lowStockProducts.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Package className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-gray-500 text-lg">¡Perfecto!</p>
                    <p className="text-gray-400 text-sm">No hay productos con stock bajo</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {lowStockProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                      >
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-600">{product.category}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="destructive">
                            {product.stock}/{product.minStock}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm border-yellow-200">
              <CardHeader className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-t-lg">
                <CardTitle className="flex items-center text-yellow-600">
                  <Calendar className="w-5 h-5 mr-2" />
                  Próximos a Vencer
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {expiringSoon.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-gray-500 text-lg">¡Excelente!</p>
                    <p className="text-gray-400 text-sm">No hay productos próximos a vencer</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {expiringSoon.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                      >
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-600">{product.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-yellow-700">
                            {new Date(product.expirationDate).toLocaleDateString()}
                          </p>
                          <Badge variant="outline" className="text-yellow-700 border-yellow-300">
                            {product.stock} unidades
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card className="shadow-sm border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Tendencias Mensuales
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="ventas"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Ventas ($)"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="stock"
                    stroke="#10b981"
                    strokeWidth={3}
                    name="Stock Total"
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="transacciones"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Transacciones"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
