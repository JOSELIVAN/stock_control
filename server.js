const express = require('express');
const fs = require('fs');
const path = require('path');

// Configuração da aplicação
const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

// Middlewares
app.use(express.json({ limit: '10mb' }));

// Servir arquivos estáticos
app.use(express.static(__dirname));

// Configuração de CORS
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Funções de banco de dados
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
    } catch (error) {
        console.error('Erro ao escrever no banco de dados:', error);
        throw new Error('Não foi possível salvar no banco de dados');
    }
}

// Função de validação
function validateProduct(produto) {
    if (!produto.nome || typeof produto.nome !== 'string' || produto.nome.trim().length === 0) {
        return { isValid: false, message: 'Nome é obrigatório' };
    }
    
    if (!produto.quantidade || isNaN(parseInt(produto.quantidade))) {
        return { isValid: false, message: 'Quantidade deve ser um número válido' };
    }
    
    return { isValid: true };
}

// Rotas da API
app.get('/produtos', (req, res) => {
    try {
        const db = readDB();
        res.json(db.produtos);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao obter produtos' });
    }
});

app.post('/produtos', (req, res) => {
    try {
        const validation = validateProduct(req.body);
        if (!validation.isValid) {
            return res.status(400).json({ error: validation.message });
        }

        const db = readDB();
        const produto = {
            ...req.body,
            id: ++db.lastId,
            nome: req.body.nome.trim(),
            quantidade: parseInt(req.body.quantidade)
        };
        
        db.produtos.push(produto);
        writeDB(db);
        res.status(201).json(produto);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar produto' });
    }
});

app.put('/produtos/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }

        const validation = validateProduct(req.body);
        if (!validation.isValid) {
            return res.status(400).json({ error: validation.message });
        }

        const db = readDB();
        const idx = db.produtos.findIndex(p => p.id === id);
        
        if (idx === -1) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }

        db.produtos[idx] = {
            id,
            nome: req.body.nome.trim(),
            quantidade: parseInt(req.body.quantidade)
        };
        
        writeDB(db);
        res.json(db.produtos[idx]);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
});

app.delete('/produtos/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }

        const db = readDB();
        const idx = db.produtos.findIndex(p => p.id === id);
        
        if (idx === -1) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }

        const removed = db.produtos.splice(idx, 1)[0];
        writeDB(db);
        res.json(removed);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao excluir produto' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📁 Banco de dados: ${DB_PATH}`);
});