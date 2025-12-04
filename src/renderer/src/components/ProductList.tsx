/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react'
import { useInventory } from '../contexts/InventoryContext'
import { useAuth } from '../contexts/AuthContext'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Badge } from './ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from './ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from './ui/dialog'
import { AddProductView } from './AddProductView'
import { Search, Edit, Trash2, AlertTriangle, Package, Plus, Eye } from 'lucide-react'

export function ProductList() {
  const { products, deleteProduct } = useInventory()
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [showAddView, setShowAddView] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)

  const categories = [...new Set(products.map((p) => p.category))]

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.barCode.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleDelete = (productId: string) => {
    deleteProduct(productId)
  }

  const handleEdit = (product: any) => {
    setEditingProduct(product)
    setShowAddView(true)
  }

  const handleBackFromEdit = () => {
    setShowAddView(false)
    setEditingProduct(null)
  }

  // Si está mostrando la vista de agregar/editar, renderizar esa vista
  if (showAddView) {
    return <AddProductView onBack={handleBackFromEdit} editProduct={editingProduct} />
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl mb-2">Gestión de Productos</h1>
          <p className="text-gray-600">Administra el inventario de productos farmacéuticos</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5 text-blue-500" />
            <span className="text-lg">{products.length} productos</span>
          </div>
          {user?.role === 'ADMIN' && (
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setShowAddView(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Agregar Producto
            </Button>
          )}
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros de Búsqueda</CardTitle>
        </CardHeader>
        <CardContent>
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
      <Card>
        <CardHeader>
          <CardTitle>Productos ({filteredProducts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No se encontraron productos</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Referencia</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Precio Venta</TableHead>
                    <TableHead>Lote</TableHead>
                    <TableHead>Vencimiento</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => {
                    const isLowStock = product.stock <= product.minStock
                    const isExpired = new Date(product.expirationDate) <= new Date()
                    const isExpiringSoon =
                      new Date(product.expirationDate) <=
                      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                              {product.foto ? (
                                <img
                                  src={product.foto}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Package className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-gray-500">
                                {product.presentationType} - {product.dose}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-mono text-sm">{product.reference}</p>
                            <p className="text-xs text-gray-500">{product.barCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className={isLowStock ? 'text-red-600 font-medium' : ''}>
                              {product.stock}
                            </span>
                            {isLowStock && <AlertTriangle className="w-4 h-4 text-red-500" />}
                          </div>
                          <p className="text-xs text-gray-500">Mín: {product.minStock}</p>
                        </TableCell>
                        <TableCell className="font-medium">
                          ${product.salePrice.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm">{product.lote}</span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={
                              isExpired
                                ? 'text-red-600 font-medium'
                                : isExpiringSoon
                                  ? 'text-orange-600'
                                  : ''
                            }
                          >
                            {new Date(product.expirationDate).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col space-y-1">
                            {isLowStock && (
                              <Badge variant="destructive" className="text-xs">
                                Stock Bajo
                              </Badge>
                            )}
                            {isExpired && (
                              <Badge variant="destructive" className="text-xs">
                                Vencido
                              </Badge>
                            )}
                            {!isExpired && isExpiringSoon && (
                              <Badge
                                variant="outline"
                                className="text-xs text-orange-600 border-orange-300"
                              >
                                Por Vencer
                              </Badge>
                            )}
                            {!isLowStock && !isExpired && !isExpiringSoon && (
                              <Badge
                                variant="outline"
                                className="text-xs text-green-600 border-green-300"
                              >
                                Normal
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Detalles del Producto</DialogTitle>
                                  <DialogDescription>
                                    Información completa del producto {product.name}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="grid grid-cols-2 gap-4 py-4">
                                  <div>
                                    <strong>Referencia:</strong> {product.reference}
                                  </div>
                                  <div>
                                    <strong>Registro Sanitario:</strong> {product.healthReg}
                                  </div>
                                  <div>
                                    <strong>Código de Barras:</strong> {product.barCode}
                                  </div>
                                  <div>
                                    <strong>Fabricante:</strong> {product.manufacturer}
                                  </div>
                                  <div>
                                    <strong>Proveedor:</strong> {product.supplier}
                                  </div>
                                  <div>
                                    <strong>Ubicación:</strong> {product.ubication}
                                  </div>
                                  <div>
                                    <strong>Condiciones:</strong> {product.storageConditions}
                                  </div>
                                  <div>
                                    <strong>Tipo de Venta:</strong> {product.soldType}
                                  </div>
                                  <div>
                                    <strong>Precio Compra:</strong> ${product.purchasePrice}
                                  </div>
                                  <div>
                                    <strong>Precio Venta:</strong> ${product.salePrice}
                                  </div>
                                  <div>
                                    <strong>Requiere Prescripción:</strong>{' '}
                                    {product.prescription ? 'Sí' : 'No'}
                                  </div>
                                  <div>
                                    <strong>Última Compra:</strong>{' '}
                                    {new Date(product.lastPurchase).toLocaleDateString()}
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            {user?.role === 'ADMIN' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(product)}
                                  className="hover:bg-blue-50 hover:text-blue-600"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Esta acción no se puede deshacer. Se eliminará
                                        permanentemente el producto &quot;{product.name}&quot; del
                                        inventario.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDelete(product.id)}
                                        className="bg-red-600 hover:bg-red-700"
                                      >
                                        Eliminar
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
