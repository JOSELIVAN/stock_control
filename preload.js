const { contextBridge, ipcRenderer } = require('electron');

// Exponer API segura al renderer usando IPC
contextBridge.exposeInMainWorld('electronAPI', {
    // Obtener todos los productos
    getProdutos: async () => {
        try {
            const result = await ipcRenderer.invoke('db:getProdutos');
            return result;
        } catch (error) {
            console.error('Error en getProdutos:', error);
            return { success: false, error: 'Erro ao obter produtos' };
        }
    },

    // Crear nuevo producto
    createProduto: async (produto) => {
        try {
            const result = await ipcRenderer.invoke('db:createProduto', produto);
            return result;
        } catch (error) {
            console.error('Error en createProduto:', error);
            return { success: false, error: 'Erro ao criar produto' };
        }
    },

    // Actualizar producto existente
    updateProduto: async (id, produto) => {
        try {
            const result = await ipcRenderer.invoke('db:updateProduto', id, produto);
            return result;
        } catch (error) {
            console.error('Error en updateProduto:', error);
            return { success: false, error: 'Erro ao atualizar produto' };
        }
    },

    // Eliminar producto
    deleteProduto: async (id) => {
        try {
            const result = await ipcRenderer.invoke('db:deleteProduto', id);
            return result;
        } catch (error) {
            console.error('Error en deleteProduto:', error);
            return { success: false, error: 'Erro ao excluir produto' };
        }
    }
});
