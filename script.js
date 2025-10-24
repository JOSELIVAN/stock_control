// Nova implementação: usa API REST no servidor em vez do localStorage

const API_BASE = 'http://localhost:3000';

async function obterProdutos() {
    const res = await fetch(`${API_BASE}/produtos`);
    return await res.json();
}

async function adicionarProduto(produto) {
    await fetch(`${API_BASE}/produtos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(produto)
    });
}

async function removerProdutoAPI(id) {
    await fetch(`${API_BASE}/produtos/${id}`, { method: 'DELETE' });
}

async function atualizarProduto(id, produto) {
    await fetch(`${API_BASE}/produtos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(produto)
    });
}

// Variável para controlar edição (agora guarda 'id' do produto)
let indiceEditando = null;

// Nova função para editar um produto: preenche o formulário e marca o id atual
async function editarProduto(id) {
    const produtos = await obterProdutos();
    const produto = produtos.find(p => p.id === id);
    if (!produto) return;
    document.getElementById('nome').value = produto.nome;
    document.getElementById('quantidade').value = produto.quantidade;
    indiceEditando = id;
    document.getElementById('nome').focus();
}

async function desenharTabela() {
    const produtos = await obterProdutos();
    const tbody = document.getElementById('tabela-produtos');
    tbody.innerHTML = "";
    produtos.forEach((produto) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${produto.nome}</td>
            <td>${produto.quantidade}</td>
            <td>
                <button onclick="editarProduto(${produto.id})">Editar</button>
                <button onclick="excluirProduto(${produto.id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function excluirProduto(id) {
    await removerProdutoAPI(id);
    // Se estava editando esse item, cancela edição
    if (indiceEditando === id) {
        indiceEditando = null;
        document.getElementById('form-produto').reset();
    }
    await desenharTabela();
}

document.getElementById('form-produto').addEventListener('submit', async function(e) {
    e.preventDefault();
    const nome = document.getElementById('nome').value;
    const quantidade = document.getElementById('quantidade').value;

    if (indiceEditando !== null) {
        // Atualiza produto existente via API
        await atualizarProduto(indiceEditando, { nome, quantidade });
        indiceEditando = null;
    } else {
        // Adiciona novo produto via API
        await adicionarProduto({ nome, quantidade });
    }

    await desenharTabela();
    this.reset();
});
window.onload = desenharTabela;