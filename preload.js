const { contextBridge } = require('electron');
const fs = require('fs');
const path = require('path');

// Ruta a la base de datos
const DB_PATH = path.join(__dirname, 'db.json');

// Funciones de base de datos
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

// Función de validación
function validateProduct(produto) {
    if (!produto.nome || typeof produto.nome !== 'string' || produto.nome.trim().length === 0) {
        return { isValid: false, message: 'Nome é obrigatório' };
    }
    
    if (!produto.quantidade || isNaN(parseInt(produto.quantidade))) {
        return { isValid: false, message: 'Quantidade deve ser um número válido' };
    }
    
    return { isValid: true };
}

// Exponer API segura al renderer
contextBridge.exposeInMainWorld('electronAPI', {
    // Obtener todos los productos
    getProdutos: () => {
        try {
            const db = readDB();
            return { success: true, data: db.produtos };
        } catch (error) {
            return { success: false, error: 'Erro ao obter produtos' };
        }
    },

    // Crear nuevo producto
    createProduto: (produto) => {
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
                return { success: true, data: novoProduto };
            } else {
                return { success: false, error: 'Erro ao salvar produto' };
            }
        } catch (error) {
            return { success: false, error: 'Erro ao criar produto' };
        }
    },

    // Actualizar producto existente
    updateProduto: (id, produto) => {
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
            return { success: false, error: 'Erro ao atualizar produto' };
        }
    },

    // Eliminar producto
    deleteProduto: (id) => {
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
            return { success: false, error: 'Erro ao excluir produto' };
        }
    }
});
