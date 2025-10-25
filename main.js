const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let serverProcess;

app.setName('Sistema de Estoque');

const isDev = !app.isPackaged; // 👈 detecta si es build o desarrollo

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        title: 'Sistema de Estoque',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            preload: path.join(__dirname, 'preload.js'),
            webSecurity: false // Temporarily for debugging
        },
        show: false,
    });

    mainWindow.setMenuBarVisibility(false);

    if (isDev) {
        // 🟢 MODO DESARROLLO
        startServer();

        setTimeout(() => {
            mainWindow.loadURL('http://localhost:3000');
            mainWindow.once('ready-to-show', () => {
                mainWindow.show();
                mainWindow.webContents.openDevTools(); // DevTools en desarrollo
            });
        }, 2000);
    } else {
        // 🟣 MODO PRODUCCIÓN (build)
        const indexPath = path.join(__dirname, 'index.html');
        mainWindow.loadFile(indexPath);
        mainWindow.once('ready-to-show', () => {
            mainWindow.show();
            // DevTools deshabilitado para producción
            // mainWindow.webContents.openDevTools();
        });
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

function startServer() {
    serverProcess = spawn('node', ['server.js'], {
        cwd: __dirname,
        stdio: 'inherit',
    });

    serverProcess.on('error', (err) => {
        console.error('Erro ao iniciar servidor:', err);
    });
}

function stopServer() {
    if (serverProcess) {
        serverProcess.kill();
        serverProcess = null;
    }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    stopServer();
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('before-quit', () => {
    stopServer();
});

// ========================
// FUNCIONES DE BASE DE DATOS
// ========================

// Obtener ruta de la base de datos
function getDBPath() {
    if (isDev) {
        return path.join(__dirname, 'db.json');
    }
    
    // En build, buscar en diferentes ubicaciones
    const possiblePaths = [
        path.join(__dirname, 'db.json'),
        path.join(process.resourcesPath, 'db.json'),
        path.join(process.cwd(), 'db.json'),
        path.join(path.dirname(process.execPath), 'db.json')
    ];
    
    for (const dbPath of possiblePaths) {
        if (fs.existsSync(dbPath)) {
            console.log('📁 DB encontrado en:', dbPath);
            return dbPath;
        }
    }
    
    // Si no existe, usar la primera ubicación y crear
    const defaultPath = possiblePaths[0];
    console.log('📁 Creando DB en:', defaultPath);
    return defaultPath;
}

const DB_PATH = getDBPath();

function readDB() {
    try {
        if (!fs.existsSync(DB_PATH)) {
            const initialData = { produtos: [], lastId: 0 };
            fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
            return initialData;
        }
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Erro ao ler o banco de dados:', error);
        return { produtos: [], lastId: 0 };
    }
}

function writeDB(data) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Erro ao escrever no banco de dados:', error);
        return false;
    }
}

function validateProduct(produto) {
    if (!produto.nome || typeof produto.nome !== 'string' || produto.nome.trim().length === 0) {
        return { isValid: false, message: 'Nome é obrigatório' };
    }
    
    if (!produto.quantidade || isNaN(parseInt(produto.quantidade))) {
        return { isValid: false, message: 'Quantidade deve ser um número válido' };
    }
    
    return { isValid: true };
}

// ========================
// HANDLERS IPC
// ========================

ipcMain.handle('db:getProdutos', () => {
    console.log('🔧 IPC: getProdutos chamado');
    try {
        const db = readDB();
        console.log('📦 Produtos encontrados:', db.produtos.length);
        return { success: true, data: db.produtos };
    } catch (error) {
        console.error('❌ Erro em getProdutos:', error);
        return { success: false, error: 'Erro ao obter produtos' };
    }
});

ipcMain.handle('db:createProduto', (event, produto) => {
    console.log('🔧 IPC: createProduto chamado com:', produto);
    try {
        const validation = validateProduct(produto);
        if (!validation.isValid) {
            return { success: false, error: validation.message };
        }

        const db = readDB();
        const novoProduto = {
            ...produto,
            id: ++db.lastId,
            nome: produto.nome.trim(),
            quantidade: parseInt(produto.quantidade)
        };
        
        db.produtos.push(novoProduto);
        const success = writeDB(db);
        
        if (success) {
            console.log('✅ Produto criado:', novoProduto);
            return { success: true, data: novoProduto };
        } else {
            return { success: false, error: 'Erro ao salvar produto' };
        }
    } catch (error) {
        console.error('❌ Erro em createProduto:', error);
        return { success: false, error: 'Erro ao criar produto' };
    }
});

ipcMain.handle('db:updateProduto', (event, id, produto) => {
    console.log('🔧 IPC: updateProduto chamado:', id, produto);
    try {
        const parsedId = parseInt(id, 10);
        if (isNaN(parsedId)) {
            return { success: false, error: 'ID inválido' };
        }

        const validation = validateProduct(produto);
        if (!validation.isValid) {
            return { success: false, error: validation.message };
        }

        const db = readDB();
        const idx = db.produtos.findIndex(p => p.id === parsedId);
        
        if (idx === -1) {
            return { success: false, error: 'Produto não encontrado' };
        }

        db.produtos[idx] = {
            id: parsedId,
            nome: produto.nome.trim(),
            quantidade: parseInt(produto.quantidade)
        };
        
        const success = writeDB(db);
        
        if (success) {
            return { success: true, data: db.produtos[idx] };
        } else {
            return { success: false, error: 'Erro ao atualizar produto' };
        }
    } catch (error) {
        console.error('❌ Erro em updateProduto:', error);
        return { success: false, error: 'Erro ao atualizar produto' };
    }
});

ipcMain.handle('db:deleteProduto', (event, id) => {
    console.log('🔧 IPC: deleteProduto chamado:', id);
    try {
        const parsedId = parseInt(id, 10);
        if (isNaN(parsedId)) {
            return { success: false, error: 'ID inválido' };
        }

        const db = readDB();
        const idx = db.produtos.findIndex(p => p.id === parsedId);
        
        if (idx === -1) {
            return { success: false, error: 'Produto não encontrado' };
        }

        const removed = db.produtos.splice(idx, 1)[0];
        const success = writeDB(db);
        
        if (success) {
            return { success: true, data: removed };
        } else {
            return { success: false, error: 'Erro ao excluir produto' };
        }
    } catch (error) {
        console.error('❌ Erro em deleteProduto:', error);
        return { success: false, error: 'Erro ao excluir produto' };
    }
});

console.log('🚀 Handlers IPC registrados');
console.log('📁 DB_PATH:', DB_PATH);
