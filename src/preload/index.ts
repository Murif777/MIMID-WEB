// src/preload/index.ts
import { contextBridge, ipcRenderer } from 'electron'

// API para el renderer
const electronAPI = {
  // Usuarios
  getUsuarios: () => ipcRenderer.invoke('db:getUsuarios'),
  getUsuario: (id: string) => ipcRenderer.invoke('db:getUsuario', id),
  insertUsuario: (usuario: any) => ipcRenderer.invoke('db:insertUsuario', usuario),
  updateUsuario: (id: string, usuario: any) => ipcRenderer.invoke('db:updateUsuario', id, usuario),
  deleteUsuario: (id: string) => ipcRenderer.invoke('db:deleteUsuario', id),
  authenticateUser: (id: string, password: string) =>
    ipcRenderer.invoke('db:authenticateUser', id, password),
  initializeDefaultUsers: () => ipcRenderer.invoke('db:initializeDefaultUsers'),

  // Productos
  getProductos: () => ipcRenderer.invoke('db:getProductos'),
  getProducto: (id: number) => ipcRenderer.invoke('db:getProducto', id),
  insertProducto: (producto: any) => ipcRenderer.invoke('db:insertProducto', producto),
  updateProductoStock: (id: number, stock: number) =>
    ipcRenderer.invoke('db:updateProductoStock', id, stock),
  getProductosConPocoStock: () => ipcRenderer.invoke('db:getProductosConPocoStock'),

  // Clientes
  getClientes: () => ipcRenderer.invoke('db:getClientes'),
  insertCliente: (cliente: any) => ipcRenderer.invoke('db:insertCliente', cliente),

  // Ventas
  insertVenta: (venta: any, detalles: any[]) =>
    ipcRenderer.invoke('db:insertVenta', venta, detalles),
  getVentasPorFecha: (fechaInicio: string, fechaFin: string) =>
    ipcRenderer.invoke('db:getVentasPorFecha', fechaInicio, fechaFin),

  // Fotos
  getPhotosPath: () => ipcRenderer.invoke('photos:getPath'),
  savePhoto: (photoBuffer: Buffer, fileName: string) =>
    ipcRenderer.invoke('photos:savePhoto', photoBuffer, fileName),
  deletePhoto: (fileName: string) => ipcRenderer.invoke('photos:deletePhoto', fileName)
}

// Exponer API al contexto del renderer
contextBridge.exposeInMainWorld('electronAPI', electronAPI)

// Tipos para TypeScript (opcional)
declare global {
  interface Window {
    electronAPI: typeof electronAPI
  }
}
