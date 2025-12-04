// src/main/ipc-handlers.ts
import { ipcMain } from 'electron'
import { dbManager } from './database/db'
import fs from 'fs'
import path from 'path'

export function setupIpcHandlers() {
  console.log('Setting up IPC handlers...') // Debug log

  // Usuarios
  ipcMain.handle('db:getUsuarios', () => {
    try {
      return dbManager.getUsuarios()
    } catch (error) {
      console.error('Error in db:getUsuarios:', error)
      throw error
    }
  })

  ipcMain.handle('db:getUsuario', (_, id: string) => {
    try {
      return dbManager.getUsuario(id)
    } catch (error) {
      console.error('Error in db:getUsuario:', error)
      throw error
    }
  })

  ipcMain.handle('db:insertUsuario', (_, usuario) => {
    try {
      return dbManager.insertUsuario(usuario)
    } catch (error) {
      console.error('Error in db:insertUsuario:', error)
      throw error
    }
  })

  ipcMain.handle('db:updateUsuario', (_, id: string, usuario) => {
    try {
      return dbManager.updateUsuario(id, usuario)
    } catch (error) {
      console.error('Error in db:updateUsuario:', error)
      throw error
    }
  })

  ipcMain.handle('db:deleteUsuario', (_, id: string) => {
    try {
      return dbManager.deleteUsuario(id)
    } catch (error) {
      console.error('Error in db:deleteUsuario:', error)
      throw error
    }
  })

  ipcMain.handle('db:authenticateUser', (_, id: string, password: string) => {
    try {
      return dbManager.authenticateUser(id, password)
    } catch (error) {
      console.error('Error in db:authenticateUser:', error)
      throw error
    }
  })

  // IMPORTANTE: Este es el handler que está fallando
  ipcMain.handle('db:initializeDefaultUsers', () => {
    try {
      console.log('Initializing default users...') // Debug log
      dbManager.initializeDefaultUsersPublic()
      return { success: true }
    } catch (error) {
      console.error('Error in db:initializeDefaultUsers:', error)
      throw error
    }
  })

  // Productos
  ipcMain.handle('db:getProductos', () => {
    try {
      return dbManager.getProductos()
    } catch (error) {
      console.error('Error in db:getProductos:', error)
      throw error
    }
  })

  ipcMain.handle('db:getProducto', (_, id: number) => {
    try {
      return dbManager.getProducto(id)
    } catch (error) {
      console.error('Error in db:getProducto:', error)
      throw error
    }
  })

  ipcMain.handle('db:insertProducto', (_, producto) => {
    try {
      return dbManager.insertProducto(producto)
    } catch (error) {
      console.error('Error in db:insertProducto:', error)
      throw error
    }
  })

  ipcMain.handle('db:updateProductoStock', (_, id: number, stock: number) => {
    try {
      return dbManager.updateProductoStock(id, stock)
    } catch (error) {
      console.error('Error in db:updateProductoStock:', error)
      throw error
    }
  })

  ipcMain.handle('db:getProductosConPocoStock', () => {
    try {
      return dbManager.getProductosConPocoStock()
    } catch (error) {
      console.error('Error in db:getProductosConPocoStock:', error)
      throw error
    }
  })

  // Clientes
  ipcMain.handle('db:getClientes', () => {
    try {
      return dbManager.getClientes()
    } catch (error) {
      console.error('Error in db:getClientes:', error)
      throw error
    }
  })

  ipcMain.handle('db:insertCliente', (_, cliente) => {
    try {
      return dbManager.insertCliente(cliente)
    } catch (error) {
      console.error('Error in db:insertCliente:', error)
      throw error
    }
  })

  // Ventas
  ipcMain.handle('db:insertVenta', (_, venta, detalles) => {
    try {
      return dbManager.insertVenta(venta, detalles)
    } catch (error) {
      console.error('Error in db:insertVenta:', error)
      throw error
    }
  })

  ipcMain.handle('db:getVentasPorFecha', (_, fechaInicio: string, fechaFin: string) => {
    try {
      return dbManager.getVentasPorFecha(fechaInicio, fechaFin)
    } catch (error) {
      console.error('Error in db:getVentasPorFecha:', error)
      throw error
    }
  })

  // Manejo de fotos
  ipcMain.handle('photos:getPath', () => {
    try {
      return dbManager.getPhotosPath()
    } catch (error) {
      console.error('Error in photos:getPath:', error)
      throw error
    }
  })

  ipcMain.handle('photos:savePhoto', async (_, photoBuffer: Buffer, fileName: string) => {
    try {
      const photosPath = dbManager.getPhotosPath()
      const filePath = path.join(photosPath, fileName)

      fs.writeFileSync(filePath, photoBuffer)
      return filePath
    } catch (error) {
      console.error('Error in photos:savePhoto:', error)
      throw new Error(`Error saving photo: ${error}`)
    }
  })

  ipcMain.handle('photos:deletePhoto', async (_, fileName: string) => {
    try {
      const photosPath = dbManager.getPhotosPath()
      const filePath = path.join(photosPath, fileName)

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
        return true
      }
      return false
    } catch (error) {
      console.error('Error in photos:deletePhoto:', error)
      throw new Error(`Error deleting photo: ${error}`)
    }
  })

  console.log('IPC handlers setup completed') // Debug log
}

// Función para limpiar handlers (útil en desarrollo)
export function cleanupIpcHandlers() {
  const handlers = [
    'db:getUsuarios',
    'db:getUsuario',
    'db:insertUsuario',
    'db:updateUsuario',
    'db:deleteUsuario',
    'db:authenticateUser',
    'db:initializeDefaultUsers',
    'db:getProductos',
    'db:getProducto',
    'db:insertProducto',
    'db:updateProductoStock',
    'db:getProductosConPocoStock',
    'db:getClientes',
    'db:insertCliente',
    'db:insertVenta',
    'db:getVentasPorFecha',
    'photos:getPath',
    'photos:savePhoto',
    'photos:deletePhoto'
  ]

  handlers.forEach((handler) => {
    ipcMain.removeHandler(handler)
  })
}
