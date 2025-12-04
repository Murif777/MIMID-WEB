import React, { useState } from 'react'
import { useInventory } from '../contexts/InventoryContext'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Switch } from './ui/switch'
//import { Separator } from './ui/separator'
import { toast } from 'sonner'
import { Package, DollarSign } from 'lucide-react'

interface AddProductProps {
  onClose?: () => void
}

export function AddProduct({ onClose }: AddProductProps) {
  const { addProduct } = useInventory()
  const [formData, setFormData] = useState({
    reference: '',
    healthReg: '',
    barCode: '',
    name: '',
    description: '',
    category: '',
    presentationType: '',
    dose: '',
    expirationDate: '',
    lote: '',
    prescription: false,
    soldType: '',
    manufacturer: '',
    storageConditions: '',
    ubication: '',
    supplier: '',
    lastPurchase: '',
    lastSale: '',
    purchasePrice: 0,
    salePrice: 0,
    stock: 0,
    foto: '',
    minStock: 0
  })

  const categories = [
    'Analgésicos',
    'Antibióticos',
    'Antiinflamatorios',
    'Gastroenterología',
    'Cardiología',
    'Dermatología',
    'Neurología',
    'Vitaminas',
    'Suplementos',
    'Otros'
  ]

  const presentationTypes = [
    'Tabletas',
    'Cápsulas',
    'Jarabe',
    'Gotas',
    'Crema',
    'Ungüento',
    'Inyectable',
    'Parche',
    'Supositorio',
    'Spray'
  ]

  const soldTypes = ['Unidad', 'Caja', 'Frasco', 'Tubo', 'Ampolla', 'Blister']

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target

    if (type === 'number') {
      setFormData((prev) => ({ ...prev, [name]: parseFloat(value) || 0 }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, prescription: checked }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.reference || !formData.name || !formData.category) {
      toast.error('Por favor complete los campos obligatorios')
      return
    }

    try {
      addProduct(formData)
      toast.success('Producto agregado exitosamente')

      // Reset form
      setFormData({
        reference: '',
        healthReg: '',
        barCode: '',
        name: '',
        description: '',
        category: '',
        presentationType: '',
        dose: '',
        expirationDate: '',
        lote: '',
        prescription: false,
        soldType: '',
        manufacturer: '',
        storageConditions: '',
        ubication: '',
        supplier: '',
        lastPurchase: '',
        lastSale: '',
        purchasePrice: 0,
        salePrice: 0,
        stock: 0,
        foto: '',
        minStock: 0
      })

      if (onClose) {
        onClose()
      }
    } catch {
      toast.error('Error al agregar el producto')
    }
  }

  return (
    <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-2">💊 Nuevo Producto Farmacéutico</h3>
        <p className="text-blue-700 text-sm">
          Complete todos los campos obligatorios (*) para registrar el producto en el inventario.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Información Básica */}
        <Card className="border-blue-200 shadow-sm">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg">
            <CardTitle className="flex items-center text-blue-900">
              <Package className="w-5 h-5 mr-2" />
              📋 Información Básica
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reference">Referencia *</Label>
                <Input
                  id="reference"
                  name="reference"
                  value={formData.reference}
                  onChange={handleChange}
                  placeholder="MED001"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="healthReg">Registro Sanitario</Label>
                <Input
                  id="healthReg"
                  name="healthReg"
                  value={formData.healthReg}
                  onChange={handleChange}
                  placeholder="INVIMA-2024-001"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="barCode">Código de Barras</Label>
                <Input
                  id="barCode"
                  name="barCode"
                  value={formData.barCode}
                  onChange={handleChange}
                  placeholder="7891234567890"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Producto *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Acetaminofén 500mg"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Descripción del producto..."
                className="w-full h-20 px-3 py-2 rounded-md border border-input bg-background text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Categoría *</Label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="presentationType">Tipo de Presentación</Label>
                <select
                  id="presentationType"
                  name="presentationType"
                  value={formData.presentationType}
                  onChange={handleChange}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Seleccionar presentación</option>
                  {presentationTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dose">Dosis</Label>
                <Input
                  id="dose"
                  name="dose"
                  value={formData.dose}
                  onChange={handleChange}
                  placeholder="500mg"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Información de Almacén */}
        <Card className="border-green-200 shadow-sm">
          <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-lg">
            <CardTitle className="flex items-center text-green-900">
              <Package className="w-5 h-5 mr-2" />
              📦 Información de Almacén
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lote">Lote</Label>
                <Input
                  id="lote"
                  name="lote"
                  value={formData.lote}
                  onChange={handleChange}
                  placeholder="LOT2024001"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expirationDate">Fecha de Vencimiento</Label>
                <Input
                  id="expirationDate"
                  name="expirationDate"
                  type="date"
                  value={formData.expirationDate}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ubication">Ubicación</Label>
                <Input
                  id="ubication"
                  name="ubication"
                  value={formData.ubication}
                  onChange={handleChange}
                  placeholder="Estante A1-B2"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="storageConditions">Condiciones de Almacenamiento</Label>
              <Input
                id="storageConditions"
                name="storageConditions"
                value={formData.storageConditions}
                onChange={handleChange}
                placeholder="Lugar seco y fresco, temperatura ambiente"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Actual</Label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minStock">Stock Mínimo</Label>
                <Input
                  id="minStock"
                  name="minStock"
                  type="number"
                  value={formData.minStock}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="soldType">Tipo de Venta</Label>
                <select
                  id="soldType"
                  name="soldType"
                  value={formData.soldType}
                  onChange={handleChange}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Seleccionar tipo</option>
                  {soldTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Información Comercial */}
        <Card className="border-purple-200 shadow-sm">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-t-lg">
            <CardTitle className="flex items-center text-purple-900">
              <DollarSign className="w-5 h-5 mr-2" />
              💰 Información Comercial
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="manufacturer">Fabricante</Label>
                <Input
                  id="manufacturer"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleChange}
                  placeholder="Laboratorios Farmacol"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier">Proveedor</Label>
                <Input
                  id="supplier"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                  placeholder="Distribuidora Médica S.A."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchasePrice">Precio de Compra</Label>
                <Input
                  id="purchasePrice"
                  name="purchasePrice"
                  type="number"
                  value={formData.purchasePrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salePrice">Precio de Venta</Label>
                <Input
                  id="salePrice"
                  name="salePrice"
                  type="number"
                  value={formData.salePrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lastPurchase">Última Compra</Label>
                <Input
                  id="lastPurchase"
                  name="lastPurchase"
                  type="date"
                  value={formData.lastPurchase}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastSale">Última Venta</Label>
                <Input
                  id="lastSale"
                  name="lastSale"
                  type="date"
                  value={formData.lastSale}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="prescription"
                checked={formData.prescription}
                onCheckedChange={handleSwitchChange}
              />
              <Label htmlFor="prescription">Requiere Prescripción Médica</Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="foto">URL de la Imagen</Label>
              <Input
                id="foto"
                name="foto"
                type="url"
                value={formData.foto}
                onChange={handleChange}
                placeholder="https://ejemplo.com/imagen.jpg"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-2">
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
          )}
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
            Agregar Producto
          </Button>
        </div>
      </form>
    </div>
  )
}
