const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());

// Serve arquivos estáticos (index.html, script.js, etc.)
app.use(express.static(__dirname));

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

function readDB() {
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify({ produtos: [], lastId: 0 }, null, 2));
    }
    return JSON.parse(fs.readFileSync(DB_PATH));
}
function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

app.get('/produtos', (req, res) => {
    const db = readDB();
    res.json(db.produtos);
});

app.post('/produtos', (req, res) => {
    const db = readDB();
    const produto = req.body;
    produto.id = ++db.lastId;
    db.produtos.push(produto);
    writeDB(db);
    res.status(201).json(produto);
});

app.put('/produtos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const db = readDB();
    const idx = db.produtos.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    db.produtos[idx] = Object.assign({ id }, req.body);
    writeDB(db);
    res.json(db.produtos[idx]);
});

app.delete('/produtos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const db = readDB();
    const idx = db.produtos.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const removed = db.produtos.splice(idx, 1)[0];
    writeDB(db);
    res.json(removed);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));