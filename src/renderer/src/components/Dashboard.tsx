import { useInventory } from '../contexts/InventoryContext'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Progress } from './ui/progress'
import {
  Package,
  AlertTriangle,
  Users,
  TrendingUp,
  Calendar,
  DollarSign,
  //ShoppingCart,
  Eye,
  Activity,
  BarChart3
} from 'lucide-react'

export function Dashboard() {
  const { products, users, getLowStockProducts, getExpiredProducts } = useInventory()
  const { user } = useAuth()

  const lowStockProducts = getLowStockProducts()
  const expiredProducts = getExpiredProducts()
  const totalValue = products.reduce((sum, product) => sum + product.salePrice * product.stock, 0)
  const averageStock =
    products.length > 0 ? products.reduce((sum, p) => sum + p.stock, 0) / products.length : 0

  const categories = [...new Set(products.map((p) => p.category))]
  const categoryStats = categories.map((category) => {
    const categoryProducts = products.filter((p) => p.category === category)
    return {
      name: category,
      count: categoryProducts.length,
      totalStock: categoryProducts.reduce((sum, p) => sum + p.stock, 0),
      totalValue: categoryProducts.reduce((sum, p) => sum + p.salePrice * p.stock, 0),
      lowStock: categoryProducts.filter((p) => p.stock <= p.minStock).length
    }
  })

  // Simular algunas ventas recientes para mostrar actividad
  const recentActivity = [
    { type: 'sale', product: 'Acetaminofén 500mg', quantity: 2, time: '10:30 AM' },
    { type: 'restock', product: 'Ibuprofeno 400mg', quantity: 50, time: '9:15 AM' },
    { type: 'sale', product: 'Omeprazol 20mg', quantity: 1, time: '8:45 AM' }
  ]

  return (
    <div className="p-6 space-y-8 bg-gradient-to-br from-gray-50 to-blue-50 min-h-full">
      {/* Header mejorado */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-blue-100">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl text-gray-900 mb-2">Bienvenido, {user?.firstName} 👋</h1>
            <p className="text-gray-600 text-lg">
              {user?.role === 'ADMIN' ? 'Panel de Administración' : 'Panel de Ventas'} - Droguería
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm text-gray-500">Última actualización</p>
              <p className="text-sm font-medium">{new Date().toLocaleTimeString()}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Métricas principales mejoradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Total Productos</CardTitle>
            <Package className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{products.length}</div>
            <p className="text-xs opacity-80 mt-1">En {categories.length} categorías</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Stock Bajo</CardTitle>
            <AlertTriangle className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{lowStockProducts.length}</div>
            <p className="text-xs opacity-80 mt-1">Requieren reposición</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Valor Total</CardTitle>
            <DollarSign className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
            <p className="text-xs opacity-80 mt-1">Inventario actual</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-90">
              {user?.role === 'ADMIN' ? 'Usuarios' : 'Promedio Stock'}
            </CardTitle>
            {user?.role === 'ADMIN' ? (
              <Users className="h-5 w-5 opacity-80" />
            ) : (
              <BarChart3 className="h-5 w-5 opacity-80" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {user?.role === 'ADMIN' ? users.length : Math.round(averageStock)}
            </div>
            <p className="text-xs opacity-80 mt-1">
              {user?.role === 'ADMIN' ? 'Usuarios registrados' : 'Unidades promedio'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productos con stock bajo mejorado */}
        <Card className="lg:col-span-2 shadow-sm border-blue-100">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 rounded-t-lg">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
                Alertas de Stock Crítico
              </div>
              {lowStockProducts.length > 0 && (
                <Badge variant="destructive" className="animate-pulse">
                  {lowStockProducts.length} críticos
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {lowStockProducts.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-gray-500 text-lg">¡Perfecto! No hay productos con stock bajo</p>
                <p className="text-gray-400 text-sm mt-1">
                  Todos los productos tienen inventario suficiente
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl border border-orange-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Package className="w-6 h-6 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{product.name}</p>
                        <p className="text-sm text-gray-600">
                          {product.category} • {product.presentationType}
                        </p>
                        <p className="text-xs text-gray-500">Ref: {product.reference}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive" className="mb-2 font-bold">
                        {product.stock} / {product.minStock}
                      </Badge>
                      <p className="text-xs text-gray-500">Stock actual / mínimo</p>
                    </div>
                  </div>
                ))}
                {lowStockProducts.length > 5 && (
                  <div className="text-center pt-4">
                    <Button variant="outline" size="sm">
                      Ver todos los {lowStockProducts.length} productos críticos
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actividad reciente */}
        <Card className="shadow-sm border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-lg">
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 text-blue-500 mr-2" />
              Actividad Reciente
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      activity.type === 'sale' ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                  ></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {activity.type === 'sale' ? '🛒 Venta' : '📦 Restock'}
                    </p>
                    <p className="text-xs text-gray-600">{activity.product}</p>
                    <p className="text-xs text-gray-500">{activity.quantity} unidades</p>
                  </div>
                  <span className="text-xs text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="w-full mt-4" size="sm">
              Ver historial completo
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Categorías mejoradas */}
      <Card className="shadow-sm border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 text-blue-500 mr-2" />
            Análisis por Categorías
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryStats.map((category) => (
              <div
                key={category.name}
                className="bg-gradient-to-br from-white to-gray-50 p-5 rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-800">{category.name}</h4>
                  {category.lowStock > 0 && (
                    <Badge variant="outline" className="text-orange-600 border-orange-300">
                      ⚠️ {category.lowStock}
                    </Badge>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Productos:</span>
                    <span className="font-medium">{category.count}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Stock total:</span>
                    <span className="font-medium">{category.totalStock}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Valor:</span>
                    <span className="font-medium">${category.totalValue.toLocaleString()}</span>
                  </div>
                  <Progress
                    value={Math.min((category.totalStock / (category.count * 50)) * 100, 100)}
                    className="h-2 mt-3"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Próximos a vencer mejorado */}
      {expiredProducts.length > 0 && (
        <Card className="shadow-sm border-red-100">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 rounded-t-lg">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center text-red-600">
                <Calendar className="w-5 h-5 mr-2" />
                Productos Críticos por Vencimiento
              </div>
              <Button variant="outline" size="sm" className="text-red-600 border-red-300">
                <Eye className="w-4 h-4 mr-2" />
                Ver todos ({expiredProducts.length})
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expiredProducts.slice(0, 6).map((product) => {
                const expirationDate = new Date(product.expirationDate)
                const now = new Date()
                const isExpired = expirationDate <= now
                const daysUntilExpiration = Math.ceil(
                  (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                )

                return (
                  <div
                    key={product.id}
                    className={`p-4 rounded-xl border-2 ${
                      isExpired ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-gray-800 text-sm">{product.name}</h4>
                      <Badge variant={isExpired ? 'destructive' : 'outline'} className="text-xs">
                        {isExpired ? '🚫 Vencido' : '⏰ Por vencer'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                    <p className="text-sm font-medium mb-2">Lote: {product.lote}</p>
                    <p
                      className={`text-sm font-medium ${isExpired ? 'text-red-600' : 'text-orange-600'}`}
                    >
                      {isExpired
                        ? `Venció hace ${Math.abs(daysUntilExpiration)} días`
                        : `Vence en ${daysUntilExpiration} días`}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <Badge variant="secondary" className="text-xs">
                        {product.stock} unidades
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {expirationDate.toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
