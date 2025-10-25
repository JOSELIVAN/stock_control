const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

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
            preload: path.join(__dirname, 'preload.js'),
        },
        show: false,
    });

    mainWindow.setMenuBarVisibility(false);

    if (isDev) {
        // 🟢 MODO DESARROLLO
        startServer();

        setTimeout(() => {
            mainWindow.loadURL('http://localhost:3000');
            mainWindow.once('ready-to-show', () => mainWindow.show());
        }, 2000);
    } else {
        // 🟣 MODO PRODUCCIÓN (build)
        const indexPath = path.join(__dirname, 'index.html');
        mainWindow.loadFile(indexPath);
        mainWindow.once('ready-to-show', () => mainWindow.show());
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
