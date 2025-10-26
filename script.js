// Estado da aplicação
let indiceEditando = null;
let isElectronMode = false; // Se determinará dinámicamente
const API_BASE = 'http://localhost:3000';

// Referências aos elementos DOM
const elementos = {
    form: null,
    inputNome: null,
    inputQuantidade: null,
    tabelaProdutos: null,
    formTitle: null
};

// Detectar modo de ejecución
function detectarModo() {
    // Verificar múltiples condiciones para mayor robustez
    const hasElectronAPI = typeof window.electronAPI !== 'undefined';
    const hasElectronMethods = hasElectronAPI && 
                              typeof window.electronAPI.getProdutos === 'function' &&
                              typeof window.electronAPI.createProduto === 'function';
    
    isElectronMode = hasElectronMethods;
    
    return isElectronMode;
}

// Inicializar referências DOM
function inicializarElementos() {
    elementos.form = document.getElementById('form-produto');
    elementos.inputNome = document.getElementById('nome');
    elementos.inputQuantidade = document.getElementById('quantidade');
    elementos.tabelaProdutos = document.getElementById('tabela-produtos');
    elementos.formTitle = document.getElementById('form-title');
}

// Funções de API que funcionam en ambos modos
async function obterProdutos() {
    try {
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.getProdutos) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            const result = await window.electronAPI.getProdutos();
            
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } else {
            // Modo desarrollo (fetch)
            const res = await fetch(`${API_BASE}/produtos`);
            if (!res.ok) {
                throw new Error(`Erro HTTP: ${res.status}`);
            }
            return await res.json();
        }
    } catch (error) {
        console.error('Erro ao obter produtos:', error);
        mostrarMensagemErro('Erro ao carregar os produtos: ' + error.message);
        return [];
    }
}

async function adicionarProduto(produto) {
    try {
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.createProduto) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            const result = await window.electronAPI.createProduto(produto);
            
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } else {
            // Modo desarrollo (fetch)
            const res = await fetch(`${API_BASE}/produtos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(produto)
            });
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Erro ao criar produto');
            }
            
            return await res.json();
        }
    } catch (error) {
        console.error('Erro ao adicionar produto:', error);
        mostrarMensagemErro('Erro ao adicionar produto: ' + error.message);
        throw error;
    }
}

async function removerProdutoAPI(id) {
    try {
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.deleteProduto) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            const result = await window.electronAPI.deleteProduto(id);
            
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } else {
            // Modo desarrollo (fetch)
            const res = await fetch(`${API_BASE}/produtos/${id}`, { 
                method: 'DELETE' 
            });
            
            if (!res.ok) {
                throw new Error('Erro ao excluir produto');
            }
            
            return await res.json();
        }
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        mostrarMensagemErro('Erro ao excluir o produto: ' + error.message);
        throw error;
    }
}

async function atualizarProduto(id, produto) {
    try {
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.updateProduto) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            const result = await window.electronAPI.updateProduto(id, produto);
            
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } else {
            // Modo desarrollo (fetch)
            const res = await fetch(`${API_BASE}/produtos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(produto)
            });
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Erro ao atualizar produto');
            }
            
            return await res.json();
        }
    } catch (error) {
        console.error('Erro ao atualizar produto:', error);
        mostrarMensagemErro('Erro ao atualizar produto: ' + error.message);
        throw error;
    }
}

// Funções de utilidade
function mostrarNotificacao(titulo, mensagem, tipo = 'info', duracao = 5000) {
    const container = document.getElementById('notification-container');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${tipo}`;
    
    notification.innerHTML = `
        <button class="notification-close" onclick="fecharNotificacao(this)">&times;</button>
        <div class="notification-title">${titulo}</div>
        <div class="notification-message">${mensagem}</div>
    `;
    
    container.appendChild(notification);
    
    // Auto-remover após duração especificada
    if (duracao > 0) {
        setTimeout(() => {
            fecharNotificacao(notification.querySelector('.notification-close'));
        }, duracao);
    }
}

function fecharNotificacao(closeBtn) {
    const notification = closeBtn.parentElement;
    notification.classList.add('removing');
    setTimeout(() => {
        if (notification.parentElement) {
            notification.parentElement.removeChild(notification);
        }
    }, 300);
}

function mostrarMensagemErro(mensagem) {
    mostrarNotificacao('Erro', mensagem, 'error', 7000);
}

function mostrarMensagemSucesso(mensagem) {
    mostrarNotificacao('Sucesso', mensagem, 'success', 3000);
}

function mostrarConfirmacao(titulo, mensagem, onConfirm, onCancel = null) {
    return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        
        overlay.innerHTML = `
            <div class="modal">
                <div class="modal-header">${titulo}</div>
                <div class="modal-body">${mensagem}</div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                    <button class="btn btn-danger" data-action="confirm">Confirmar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Event listeners para os botões
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay || e.target.dataset.action) {
                const confirmed = e.target.dataset.action === 'confirm';
                
                // Remover modal
                overlay.style.animation = 'fadeOut 0.2s ease';
                setTimeout(() => {
                    if (overlay.parentElement) {
                        overlay.parentElement.removeChild(overlay);
                    }
                }, 200);
                
                // Executar callbacks
                if (confirmed && onConfirm) {
                    onConfirm();
                }
                if (!confirmed && onCancel) {
                    onCancel();
                }
                
                resolve(confirmed);
            }
        });
    });
}

function validarFormulario(nome, quantidade) {
    if (!nome || nome.trim().length === 0) {
        return { isValid: false, message: 'O nome é obrigatório' };
    }
    
    if (!quantidade || isNaN(parseInt(quantidade)) || parseInt(quantidade) < 0) {
        return { isValid: false, message: 'A quantidade deve ser um número válido maior ou igual a 0' };
    }
    
    return { isValid: true };
}

function limparFormulario() {
    elementos.form.reset();
    indiceEditando = null;
    elementos.formTitle.textContent = 'Adicionar Produto';
    elementos.inputNome.focus();
}

// Funções principais
async function editarProduto(id) {
    try {
        const produtos = await obterProdutos();
        const produto = produtos.find(p => p.id === id);
        
        if (!produto) {
            mostrarMensagemErro('Produto não encontrado');
            return;
        }
        
        elementos.inputNome.value = produto.nome;
        elementos.inputQuantidade.value = produto.quantidade;
        indiceEditando = id;
        elementos.formTitle.textContent = 'Editar Produto';
        elementos.inputNome.focus();
    } catch (error) {
        console.error('Erro ao editar produto:', error);
    }
}

async function desenharTabela() {
    try {
        const produtos = await obterProdutos();
        elementos.tabelaProdutos.innerHTML = "";
        
        if (produtos.length === 0) {
            elementos.tabelaProdutos.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #666;">Nenhum produto cadastrado</td></tr>';
            return;
        }
        
        produtos.forEach((produto) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${produto.nome}</td>
                <td>${produto.quantidade}</td>
                <td>
                    <button onclick="editarProduto(${produto.id})" class="btn-edit">✏️ Editar</button>
                    <button onclick="excluirProduto(${produto.id})" class="btn-delete">🗑️ Excluir</button>
                </td>
            `;
            elementos.tabelaProdutos.appendChild(tr);
        });
    } catch (error) {
        console.error('Erro ao desenhar tabela:', error);
        elementos.tabelaProdutos.innerHTML = '<tr><td colspan="3" style="text-align: center; color: red;">Erro ao carregar produtos</td></tr>';
    }
}

async function excluirProduto(id) {
    mostrarConfirmacao(
        'Confirmar Exclusão',
        'Tem certeza de que deseja excluir este produto? Esta ação não pode ser desfeita.',
        async () => {
            try {
                await removerProdutoAPI(id);
                
                // Se estava editando esse item, cancela edição
                if (indiceEditando === id) {
                    limparFormulario();
                }
                
                await desenharTabela();
                mostrarMensagemSucesso('Produto excluído com sucesso!');
            } catch (error) {
                console.error('Erro ao excluir produto:', error);
            }
        }
    );
}

// Event Listeners e inicialização
function inicializarEventListeners() {
    elementos.form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const nome = elementos.inputNome.value.trim();
        const quantidade = elementos.inputQuantidade.value.trim();
        
        // Validar formulário
        const validation = validarFormulario(nome, quantidade);
        if (!validation.isValid) {
            mostrarMensagemErro(validation.message);
            return;
        }
        
        try {
            const dadosProduto = { 
                nome, 
                quantidade: parseInt(quantidade) 
            };
            
            if (indiceEditando !== null) {
                // Atualizar produto existente
                await atualizarProduto(indiceEditando, dadosProduto);
                mostrarMensagemSucesso('Produto atualizado com sucesso!');
            } else {
                // Adicionar novo produto
                await adicionarProduto(dadosProduto);
                mostrarMensagemSucesso('Produto adicionado com sucesso!');
            }
            
            await desenharTabela();
            limparFormulario();
        } catch (error) {
            // O erro já é tratado nas funções de API
            console.error('Erro no formulário:', error);
        }
    });
}

// Inicialización de la aplicación
async function inicializarApp() {
    try {
        // Detectar modo de ejecución
        detectarModo();
        
        inicializarElementos();
        
        // Verificar que los elementos existen
        if (!elementos.form || !elementos.tabelaProdutos) {
            throw new Error('Elementos DOM não encontrados');
        }
        
        inicializarEventListeners();
        await desenharTabela();
    } catch (error) {
        console.error('Erro ao inicializar aplicação:', error);
        mostrarMensagemErro('Erro ao inicializar a aplicação: ' + error.message);
    }
}

// Iniciar quando a página carrega
window.addEventListener('DOMContentLoaded', inicializarApp);