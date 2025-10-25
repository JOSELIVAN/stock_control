const { contextBridge, ipcRenderer } = require('electron');

console.log('🚀 Preload script cargado');

// Exponer API segura al renderer usando IPC
contextBridge.exposeInMainWorld('electronAPI', {
    // Obtener todos los productos
    getProdutos: async () => {
        console.log('🔧 electronAPI.getProdutos() llamado');
        try {
            const result = await ipcRenderer.invoke('db:getProdutos');
            console.log('� Resultado IPC:', result);
            return result;
        } catch (error) {
            console.error('❌ Error en getProdutos:', error);
            return { success: false, error: 'Erro ao obter produtos' };
        }
    },

    // Crear nuevo producto
    createProduto: async (produto) => {
        console.log('🔧 electronAPI.createProduto() llamado con:', produto);
        try {
            const result = await ipcRenderer.invoke('db:createProduto', produto);
            console.log('📋 Resultado IPC:', result);
            return result;
        } catch (error) {
            console.error('❌ Error en createProduto:', error);
            return { success: false, error: 'Erro ao criar produto' };
        }
    },

    // Actualizar producto existente
    updateProduto: async (id, produto) => {
        console.log('🔧 electronAPI.updateProduto() llamado:', id, produto);
        try {
            const result = await ipcRenderer.invoke('db:updateProduto', id, produto);
            console.log('📋 Resultado IPC:', result);
            return result;
        } catch (error) {
            console.error('❌ Error en updateProduto:', error);
            return { success: false, error: 'Erro ao atualizar produto' };
        }
    },

    // Eliminar producto
    deleteProduto: async (id) => {
        console.log('🔧 electronAPI.deleteProduto() llamado:', id);
        try {
            const result = await ipcRenderer.invoke('db:deleteProduto', id);
            console.log('📋 Resultado IPC:', result);
            return result;
        } catch (error) {
            console.error('❌ Error en deleteProduto:', error);
            return { success: false, error: 'Erro ao excluir produto' };
        }
    }
});

console.log('✅ electronAPI expuesta correctamente via IPC');
