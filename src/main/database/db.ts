// src/main/database/db.ts
import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'

export interface Producto {
  id?: number
  nombre: string
  codigo_barras: string
  precio: number
  stock: number
  stock_minimo: number
  fecha_vencimiento: string
  foto_path?: string
  descripcion?: string
  proveedor_id?: number
  categoria: string
  created_at?: string
  updated_at?: string
}

export interface Cliente {
  id?: number
  cedula: string
  nombre: string
  telefono: string
  direccion?: string
  email?: string
  created_at?: string
}

export interface Venta {
  id?: number
  cliente_id?: number
  total: number
  fecha: string
  metodo_pago: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA'
  created_at?: string
}

export interface VentaDetalle {
  id?: number
  venta_id: number
  producto_id: number
  cantidad: number
  precio_unitario: number
  subtotal: number
}

export interface Usuario {
  Id: string
  FirstName: string
  LastName: string
  Phone?: string
  Photo?: Buffer
  Password: string
  Role: 'ADMIN' | 'USER'
  CreatedDate?: string
}

class DatabaseManager {
  private db: Database.Database
  private dbPath: string

  constructor() {
    // Crear carpeta de datos en la carpeta de usuario
    const userDataPath = app.getPath('userData')
    const dbDir = path.join(userDataPath, 'drogueria-data')

    // Crear directorios si no existen
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }

    // Crear carpeta para fotos
    const photosDir = path.join(dbDir, 'fotos')
    if (!fs.existsSync(photosDir)) {
      fs.mkdirSync(photosDir, { recursive: true })
    }

    this.dbPath = path.join(dbDir, 'drogueria.db')
    this.db = new Database(this.dbPath)

    // Configurar WAL mode para mejor concurrencia
    this.db.pragma('journal_mode = WAL')
    this.db.pragma('foreign_keys = ON')

    this.initializeTables()
  }

  private initializeTables() {
    // Crear tablas
    const createTables = `
      CREATE TABLE IF NOT EXISTS Usuarios (
        Id TEXT PRIMARY KEY,
        FirstName TEXT NOT NULL,
        LastName TEXT NOT NULL,
        Phone TEXT,
        Photo BLOB,
        Password TEXT NOT NULL,
        Role TEXT NOT NULL CHECK(Role IN ('ADMIN', 'USER')),
        CreatedDate DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        codigo_barras TEXT UNIQUE,
        precio REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        stock_minimo INTEGER NOT NULL DEFAULT 5,
        fecha_vencimiento TEXT,
        foto_path TEXT,
        descripcion TEXT,
        proveedor_id INTEGER,
        categoria TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cedula TEXT UNIQUE NOT NULL,
        nombre TEXT NOT NULL,
        telefono TEXT,
        direccion TEXT,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ventas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente_id INTEGER,
        total REAL NOT NULL,
        fecha TEXT NOT NULL,
        metodo_pago TEXT NOT NULL CHECK(metodo_pago IN ('EFECTIVO', 'TARJETA', 'TRANSFERENCIA')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cliente_id) REFERENCES clientes (id)
      );

      CREATE TABLE IF NOT EXISTS venta_detalles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venta_id INTEGER NOT NULL,
        producto_id INTEGER NOT NULL,
        cantidad INTEGER NOT NULL,
        precio_unitario REAL NOT NULL,
        subtotal REAL NOT NULL,
        FOREIGN KEY (venta_id) REFERENCES ventas (id) ON DELETE CASCADE,
        FOREIGN KEY (producto_id) REFERENCES productos (id)
      );

      CREATE TABLE IF NOT EXISTS proveedores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        contacto TEXT,
        telefono TEXT,
        email TEXT,
        direccion TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Índices para mejorar rendimiento
      CREATE INDEX IF NOT EXISTS idx_usuarios_id ON Usuarios(Id);
      CREATE INDEX IF NOT EXISTS idx_productos_codigo ON productos(codigo_barras);
      CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos(nombre);
      CREATE INDEX IF NOT EXISTS idx_clientes_cedula ON clientes(cedula);
      CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha);
    `

    this.db.exec(createTables)

    // Inicializar usuario por defecto
    this.initializeDefaultUsers()
  }

  private initializeDefaultUsers() {
    // Verificar si ya existe el usuario admin
    const adminExists = this.db.prepare('SELECT Id FROM Usuarios WHERE Id = ?').get('admin')

    if (!adminExists) {
      // Crear usuario administrador por defecto
      const insertAdmin = this.db.prepare(`
        INSERT INTO Usuarios (Id, FirstName, LastName, Phone, Password, Role)
        VALUES (?, ?, ?, ?, ?, ?)
      `)

      insertAdmin.run('admin', 'Administrador', 'Sistema', '+57 300 000 0000', 'admin123', 'ADMIN')

      console.log('Usuario administrador por defecto creado: admin / admin123')
    }
  }

  // Métodos para usuarios
  getUsuarios(): Usuario[] {
    return this.db.prepare('SELECT * FROM Usuarios ORDER BY FirstName').all() as Usuario[]
  }

  getUsuario(id: string): Usuario | undefined {
    return this.db.prepare('SELECT * FROM Usuarios WHERE Id = ?').get(id) as Usuario
  }

  insertUsuario(usuario: Omit<Usuario, 'CreatedDate'>): boolean {
    try {
      const stmt = this.db.prepare(`
        INSERT INTO Usuarios (Id, FirstName, LastName, Phone, Photo, Password, Role)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)

      stmt.run(
        usuario.Id,
        usuario.FirstName,
        usuario.LastName,
        usuario.Phone,
        usuario.Photo,
        usuario.Password,
        usuario.Role
      )

      return true
    } catch (error) {
      console.error('Error inserting user:', error)
      return false
    }
  }

  updateUsuario(id: string, usuario: Partial<Omit<Usuario, 'Id' | 'CreatedDate'>>): boolean {
    try {
      const fields: string[] = []
      const values: any[] = []

      if (usuario.FirstName !== undefined) {
        fields.push('FirstName = ?')
        values.push(usuario.FirstName)
      }
      if (usuario.LastName !== undefined) {
        fields.push('LastName = ?')
        values.push(usuario.LastName)
      }
      if (usuario.Phone !== undefined) {
        fields.push('Phone = ?')
        values.push(usuario.Phone)
      }
      if (usuario.Photo !== undefined) {
        fields.push('Photo = ?')
        values.push(usuario.Photo)
      }
      if (usuario.Password !== undefined) {
        fields.push('Password = ?')
        values.push(usuario.Password)
      }
      if (usuario.Role !== undefined) {
        fields.push('Role = ?')
        values.push(usuario.Role)
      }

      if (fields.length === 0) return false

      values.push(id)

      const stmt = this.db.prepare(`UPDATE Usuarios SET ${fields.join(', ')} WHERE Id = ?`)
      const result = stmt.run(...values)

      return result.changes > 0
    } catch (error) {
      console.error('Error updating user:', error)
      return false
    }
  }

  deleteUsuario(id: string): boolean {
    try {
      const stmt = this.db.prepare('DELETE FROM Usuarios WHERE Id = ?')
      const result = stmt.run(id)
      return result.changes > 0
    } catch (error) {
      console.error('Error deleting user:', error)
      return false
    }
  }

  authenticateUser(id: string, password: string): Usuario | null {
    try {
      const user = this.db
        .prepare('SELECT * FROM Usuarios WHERE Id = ? AND Password = ?')
        .get(id, password) as Usuario
      return user || null
    } catch (error) {
      console.error('Error authenticating user:', error)
      return null
    }
  }

  // Método público para inicializar usuarios por defecto
  initializeDefaultUsersPublic(): void {
    this.initializeDefaultUsers()
  }

  // Métodos para productos
  getProductos(): Producto[] {
    return this.db.prepare('SELECT * FROM productos ORDER BY nombre').all() as Producto[]
  }

  getProducto(id: number): Producto | undefined {
    return this.db.prepare('SELECT * FROM productos WHERE id = ?').get(id) as Producto
  }

  insertProducto(producto: Omit<Producto, 'id' | 'created_at' | 'updated_at'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO productos (nombre, codigo_barras, precio, stock, stock_minimo, fecha_vencimiento, foto_path, descripcion, proveedor_id, categoria)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const result = stmt.run(
      producto.nombre,
      producto.codigo_barras,
      producto.precio,
      producto.stock,
      producto.stock_minimo,
      producto.fecha_vencimiento,
      producto.foto_path,
      producto.descripcion,
      producto.proveedor_id,
      producto.categoria
    )

    return result.lastInsertRowid as number
  }

  updateProductoStock(id: number, nuevoStock: number): void {
    this.db
      .prepare('UPDATE productos SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(nuevoStock, id)
  }

  // Métodos para clientes
  getClientes(): Cliente[] {
    return this.db.prepare('SELECT * FROM clientes ORDER BY nombre').all() as Cliente[]
  }

  insertCliente(cliente: Omit<Cliente, 'id' | 'created_at'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO clientes (cedula, nombre, telefono, direccion, email)
      VALUES (?, ?, ?, ?, ?)
    `)

    const result = stmt.run(
      cliente.cedula,
      cliente.nombre,
      cliente.telefono,
      cliente.direccion,
      cliente.email
    )

    return result.lastInsertRowid as number
  }

  // Métodos para ventas
  insertVenta(
    venta: Omit<Venta, 'id' | 'created_at'>,
    detalles: Omit<VentaDetalle, 'id' | 'venta_id'>[]
  ): number {
    const transaction = this.db.transaction(() => {
      // Insertar venta
      const ventaStmt = this.db.prepare(`
        INSERT INTO ventas (cliente_id, total, fecha, metodo_pago)
        VALUES (?, ?, ?, ?)
      `)

      const ventaResult = ventaStmt.run(
        venta.cliente_id,
        venta.total,
        venta.fecha,
        venta.metodo_pago
      )

      const ventaId = ventaResult.lastInsertRowid as number

      // Insertar detalles y actualizar stock
      const detalleStmt = this.db.prepare(`
        INSERT INTO venta_detalles (venta_id, producto_id, cantidad, precio_unitario, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `)

      const updateStockStmt = this.db.prepare(`
        UPDATE productos SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `)

      for (const detalle of detalles) {
        detalleStmt.run(
          ventaId,
          detalle.producto_id,
          detalle.cantidad,
          detalle.precio_unitario,
          detalle.subtotal
        )

        updateStockStmt.run(detalle.cantidad, detalle.producto_id)
      }

      return ventaId
    })

    return transaction()
  }

  // Reportes y consultas útiles
  getProductosConPocoStock(): Producto[] {
    return this.db
      .prepare('SELECT * FROM productos WHERE stock <= stock_minimo')
      .all() as Producto[]
  }

  getVentasPorFecha(fechaInicio: string, fechaFin: string): any[] {
    return this.db
      .prepare(
        `
      SELECT v.*, c.nombre as cliente_nombre
      FROM ventas v
      LEFT JOIN clientes c ON v.cliente_id = c.id
      WHERE v.fecha BETWEEN ? AND ?
      ORDER BY v.fecha DESC
    `
      )
      .all(fechaInicio, fechaFin)
  }

  // Obtener ruta de fotos
  getPhotosPath(): string {
    const userDataPath = app.getPath('userData')
    return path.join(userDataPath, 'drogueria-data', 'fotos')
  }

  // Cerrar conexión
  close(): void {
    this.db.close()
  }
}

export const dbManager = new DatabaseManager()
