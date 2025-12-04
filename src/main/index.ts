// src/main/index.ts - Configuración completa de ventana
import { app, BrowserWindow, Menu } from 'electron'
import { join } from 'path'
import { setupIpcHandlers, cleanupIpcHandlers } from './ipc-handlers'
import { dbManager } from './database/db'

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,

    // Configuración de ventana personalizada
    titleBarStyle: 'default', // o 'hidden' para ocultar la barra de título
    frame: true, // false para ventana sin marco
    resizable: true, // false para ventana no redimensionable
    maximizable: true, // false para deshabilitar maximizar
    minimizable: true, // false para deshabilitar minimizar
    closable: true, // false para deshabilitar cerrar

    // Configuración de apariencia
    show: false, // No mostrar hasta que esté lista
    center: true, // Centrar en pantalla

    // Configuración avanzada
    skipTaskbar: false, // true para ocultar de la barra de tareas
    alwaysOnTop: false, // true para mantener siempre encima
    fullscreenable: true, // false para deshabilitar pantalla completa

    // Icono de la aplicación (opcional)
    // icon: join(__dirname, '../assets/icon.png'),

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, '../preload/index.js'),
      webSecurity: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
      // Deshabilitar DevTools en producción
      devTools: process.env.NODE_ENV === 'development'
    }
  })

  // Cargar la aplicación
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')

    // SOLO abrir DevTools en desarrollo y de forma condicional
    // Comentar o eliminar esta línea para no abrir DevTools automáticamente:
    // mainWindow.webContents.openDevTools()

    // Opcional: Abrir DevTools solo con una tecla (F12)
    mainWindow.webContents.on('before-input-event', (_event, input) => {
      if (input.key === 'F12') {
        mainWindow.webContents.toggleDevTools()
      }
    })
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Mostrar ventana cuando esté lista (evita parpadeo)
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()

    // Opcional: Maximizar al iniciar
    // mainWindow.maximize()
  })

  // Opcional: Personalizar el comportamiento de cerrar
  mainWindow.on('close', (_event) => {
    // Prevenir cierre y minimizar a la bandeja del sistema (opcional)
    // event.preventDefault()
    // mainWindow.hide()
  })

  return mainWindow
}

// IMPORTANTE: Deshabilitar o personalizar el menú por defecto
const createApplicationMenu = () => {
  // Opción 1: Deshabilitar completamente el menú
  Menu.setApplicationMenu(null)

  // Opción 2: Crear un menú personalizado minimalista
  /*
  const template = [
    {
      label: 'Archivo',
      submenu: [
        {
          label: 'Salir',
          accelerator: 'CmdOrCtrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: 'Ayuda',
      submenu: [
        {
          label: 'Acerca de',
          click: () => {
            // Mostrar ventana "Acerca de"
          }
        }
      ]
    }
  ]
  
  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
  */
}

// Configurar handlers ANTES de app.whenReady()
console.log('Setting up IPC handlers on main process startup...')
setupIpcHandlers()

app.whenReady().then(async () => {
  console.log('App is ready, creating window...')

  // Configurar menú personalizado
  createApplicationMenu()

  try {
    console.log('Initializing database...')
    dbManager.initializeDefaultUsersPublic()
    console.log('Database initialized successfully')
  } catch (error) {
    console.error('Error initializing database:', error)
  }

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  cleanupIpcHandlers()
  dbManager.close()

  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// Opcional: Prevenir múltiples instancias
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    // Alguien intentó ejecutar una segunda instancia, enfocar la ventana existente
    const windows = BrowserWindow.getAllWindows()
    if (windows.length > 0) {
      const mainWindow = windows[0]
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })
}

// Deshabilitar navegación a URLs externas (seguridad)
app.on('web-contents-created', (_event, contents) => {
  // Reemplazar 'new-window' (obsoleto) por 'window-open'
  contents.setWindowOpenHandler(({ url }) => {
    // Prevenir apertura de ventanas externas
    console.log(`Blocked window open attempt to: ${url}`)
    return { action: 'deny' }
  })

  contents.on('will-navigate', (navigationEvent, navigationURL) => {
    const parsedUrl = new URL(navigationURL)

    // Solo permitir navegación local en desarrollo
    if (process.env.NODE_ENV === 'development') {
      if (parsedUrl.origin !== 'http://localhost:5173') {
        navigationEvent.preventDefault()
      }
    } else {
      // En producción, prevenir toda navegación externa
      navigationEvent.preventDefault()
    }
  })
})

// Manejo de errores
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
})
