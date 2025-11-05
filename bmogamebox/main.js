const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 500,
        height: 700,
        resizable: false,
        backgroundColor: '#667eea',
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        },
        icon: path.join(__dirname, 'bmo2.ico') // İsterseniz ikon ekleyin
    });

    mainWindow.loadFile('index.html');
    
    // DevTools'u KAPALI tut - sadece geliştirme sırasında aç
    // mainWindow.webContents.openDevTools();
}

// Uygulama hazır olduğunda pencereyi oluştur
app.whenReady().then(createWindow);

// Tüm pencereler kapatıldığında uygulamadan çık (macOS hariç)
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// Oyun başlatma fonksiyonu
ipcMain.on('launch-game', (event, gameName) => {
    const isDev = !app.isPackaged;
    const basePath = isDev 
        ? __dirname 
        : path.join(process.resourcesPath, 'app');
    
    const gameExePaths = {
        'tetris': path.join(basePath, 'games', 'tetris.exe'),
        'pacman': path.join(basePath, 'games', 'pacman.exe'),
        'crossy': path.join(basePath, 'games', 'crossy.exe'),
        'mario': path.join(basePath, 'games', 'super mario.exe')
    };

    const gamePath = gameExePaths[gameName];

    if (gamePath && require('fs').existsSync(gamePath)) {
        // Oyunu TAMAMEN bağımsız başlat - hiç pencere açma!
        const gameProcess = spawn(gamePath, [], {
            detached: true,
            stdio: 'ignore',
            shell: false,
            windowsHide: false
        });
        
        // Process'i tamamen serbest bırak
        gameProcess.unref();
        
        console.log(`${gameName} başlatıldı!`);
    } else {
        event.reply('game-launch-error', `Hata: ${gameName} bulunamadı!\nYol: ${gamePath}`);
    }
});