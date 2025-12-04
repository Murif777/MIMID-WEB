import { useState } from 'react'
import { useInventory } from '../contexts/InventoryContext'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
  //DialogTrigger
} from './ui/dialog'
import { toast } from 'sonner'
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Receipt,
  Calculator,
  Package,
  //DollarSign,
  //Barcode,
  User,
  //Clock,
  CheckCircle,
  Trash2,
  CreditCard
} from 'lucide-react'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  stock: number
  category: string
  presentationType: string
}

export function SalesView() {
  const { products } = useInventory()
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [customerName, setCustomerName] = useState('')
  const [customerIdType, setCustomerIdType] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [showInvoice, setShowInvoice] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [lastSale, setLastSale] = useState<any>(null)

  const categories = [...new Set(products.map((p) => p.category))]

  const idTypes = [
    'Cédula de Ciudadanía',
    'Cédula de Extranjería',
    'Tarjeta de Identidad',
    'Pasaporte',
    'NIT',
    'Otro'
  ]

  const filteredProducts = products.filter((product) => {
    if (product.stock === 0) return false // No mostrar productos sin stock

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.barCode.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const addToCart = (product: any) => {
    const existingItem = cart.find((item) => item.id === product.id)

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        toast.error(`No hay suficiente stock disponible (${product.stock} unidades)`)
        return
      }

      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      )
    } else {
      const cartItem: CartItem = {
        id: product.id,
        name: product.name,
        price: product.salePrice,
        quantity: 1,
        stock: product.stock,
        category: product.category,
        presentationType: product.presentationType
      }
      setCart([...cart, cartItem])
    }

    toast.success(`${product.name} agregado al carrito`)
  }

  const updateQuantity = (id: string, newQuantity: number) => {
    const item = cart.find((item) => item.id === id)
    if (!item) return

    if (newQuantity <= 0) {
      removeFromCart(id)
      return
    }

    if (newQuantity > item.stock) {
      toast.error(`No hay suficiente stock disponible (${item.stock} unidades)`)
      return
    }

    setCart(cart.map((item) => (item.id === id ? { ...item, quantity: newQuantity } : item)))
  }

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id))
  }

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const calculateTax = () => {
    return calculateTotal() * 0.19 // IVA 19%
  }

  const processSale = () => {
    if (cart.length === 0) {
      toast.error('El carrito está vacío')
      return
    }

    const sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      customer: customerName || 'Cliente Regular',
      customerIdType: customerIdType,
      customerId: customerId,
      items: [...cart],
      subtotal: calculateTotal(),
      tax: calculateTax(),
      total: calculateTotal() + calculateTax(),
      cashier: `${user?.firstName} ${user?.lastName}`,
      cashierId: user?.id,
      confirmed: false
    }

    setLastSale(sale)
    setShowInvoice(true)

    toast.success('¡Venta creada! Confirme para finalizar.')
  }

  const confirmSale = () => {
    if (lastSale) {
      const confirmedSale = { ...lastSale, confirmed: true }
      setLastSale(confirmedSale)

      // Limpiar formulario después de confirmar
      setCart([])
      setCustomerName('')
      setCustomerId('')
      setCustomerIdType('')

      toast.success('¡Venta confirmada exitosamente!')
    }
  }

  const clearCart = () => {
    setCart([])
    toast.info('Carrito limpiado')
  }

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-green-50 min-h-full">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-green-100">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl text-gray-900 mb-2">🛒 Punto de Venta</h1>
            <p className="text-gray-600 text-lg">Sistema de facturación y ventas</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Vendedor</p>
              <p className="font-medium">
                {user?.firstName} {user?.lastName}
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productos */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filtros de búsqueda */}
          <Card className="shadow-sm border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
              <CardTitle className="flex items-center">
                <Search className="w-5 h-5 text-blue-500 mr-2" />
                Buscar Productos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Buscar por nombre, referencia, código de barras..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="">Todas las categorías</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lista de productos */}
          <Card className="shadow-sm border-blue-100">
            <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Package className="w-5 h-5 text-green-500 mr-2" />
                  Productos Disponibles ({filteredProducts.length})
                </div>
                <Badge variant="outline" className="text-green-600 border-green-300">
                  Solo productos en stock
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No se encontraron productos disponibles</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {filteredProducts.map((product) => {
                    const isLowStock = product.stock <= product.minStock

                    return (
                      <div
                        key={product.id}
                        className="bg-gradient-to-r from-white to-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-800 text-sm">{product.name}</h4>
                            <p className="text-xs text-gray-600">
                              {product.category} • {product.presentationType}
                            </p>
                            <p className="text-xs text-gray-500">Ref: {product.reference}</p>
                          </div>
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center overflow-hidden ml-3">
                            {product.foto ? (
                              <img
                                src={product.foto}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-6 h-6 text-blue-600" />
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                          <div className="text-right">
                            <p className="text-lg font-bold text-green-600">
                              ${product.salePrice.toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500">Precio unitario</p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center space-x-1">
                              <span
                                className={`text-sm font-medium ${isLowStock ? 'text-red-600' : 'text-gray-700'}`}
                              >
                                {product.stock}
                              </span>
                              {isLowStock && (
                                <Badge variant="destructive" className="text-xs px-1">
                                  Bajo
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">En stock</p>
                          </div>
                        </div>

                        <Button
                          onClick={() => addToCart(product)}
                          className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
                          size="sm"
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Agregar al Carrito
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Carrito y Facturación */}
        <div className="space-y-6">
          {/* Información del cliente */}
          <Card className="shadow-sm border-purple-100">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 text-purple-500 mr-2" />
                Información del Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="space-y-2">
                <Label htmlFor="customerName">Nombre (Opcional)</Label>
                <Input
                  id="customerName"
                  placeholder="Nombre del cliente"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerIdType">Tipo de Identificación (Opcional)</Label>
                <select
                  id="customerIdType"
                  value={customerIdType}
                  onChange={(e) => setCustomerIdType(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Seleccionar tipo</option>
                  {idTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerId">Número de Identificación (Opcional)</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="customerId"
                    placeholder="Número de identificación"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Carrito de compras */}
          <Card className="shadow-sm border-green-100">
            <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <ShoppingCart className="w-5 h-5 text-green-500 mr-2" />
                  Carrito ({cart.length})
                </div>
                {cart.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Carrito vacío</p>
                  <p className="text-gray-400 text-sm">Agrega productos para comenzar</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-sm">{item.name}</h5>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-600 hover:text-red-700 h-6 w-6 p-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-6 w-6 p-0"
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="font-medium text-sm w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-6 w-6 p-0"
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-sm">
                            ${(item.price * item.quantity).toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            ${item.price.toLocaleString()} c/u
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumen de facturación */}
          {cart.length > 0 && (
            <Card className="shadow-lg border-blue-200">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-green-50 rounded-t-lg">
                <CardTitle className="flex items-center">
                  <Calculator className="w-5 h-5 text-blue-500 mr-2" />
                  Resumen de Venta
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-medium">${calculateTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>IVA (19%):</span>
                  <span className="font-medium">${calculateTax().toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">
                    ${(calculateTotal() + calculateTax()).toLocaleString()}
                  </span>
                </div>

                <Button
                  onClick={processSale}
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-medium py-3"
                  size="lg"
                >
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Procesar Venta
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modal de factura */}
      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Receipt className="w-5 h-5 mr-2" />
              Factura de Venta
            </DialogTitle>
            <DialogDescription>
              {lastSale?.confirmed
                ? 'Venta confirmada exitosamente'
                : 'Venta creada - Pendiente de confirmar'}
            </DialogDescription>
          </DialogHeader>

          {lastSale && (
            <div className="space-y-6 py-4">
              {/* Encabezado de factura */}
              <div className="text-center border-b pb-4">
                <h2 className="text-xl font-bold">DROGUERÍA</h2>
                <p className="text-sm text-gray-600">Sistema de Inventario</p>
                <p className="text-xs text-gray-500">Factura No. {lastSale.id}</p>
                {lastSale.confirmed && (
                  <Badge className="bg-green-100 text-green-800 border-green-300">CONFIRMADA</Badge>
                )}
              </div>

              {/* Información de venta */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p>
                    <strong>Cliente:</strong> {lastSale.customer}
                  </p>
                  {lastSale.customerIdType && (
                    <p>
                      <strong>Tipo ID:</strong> {lastSale.customerIdType}
                    </p>
                  )}
                  {lastSale.customerId && (
                    <p>
                      <strong>Identificación:</strong> {lastSale.customerId}
                    </p>
                  )}
                  <p>
                    <strong>Fecha:</strong> {new Date(lastSale.date).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p>
                    <strong>Vendedor:</strong> {lastSale.cashier}
                  </p>
                  <p>
                    <strong>ID Vendedor:</strong> {lastSale.cashierId}
                  </p>
                </div>
              </div>

              {/* Productos */}
              <div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cant.</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lastSale.items.map((item: CartItem) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>${item.price.toLocaleString()}</TableCell>
                        <TableCell>${(item.price * item.quantity).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Totales */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${lastSale.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>IVA (19%):</span>
                  <span>${lastSale.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span>${lastSale.total.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowInvoice(false)}>
                  Cerrar
                </Button>
                {!lastSale.confirmed && (
                  <Button onClick={confirmSale} className="bg-green-600 hover:bg-green-700">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Confirmar
                  </Button>
                )}
                <Button onClick={() => window.print()}>
                  <Receipt className="w-4 h-4 mr-2" />
                  Imprimir
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
