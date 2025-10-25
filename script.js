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
    
    // También verificar si estamos en un contexto de Electron
    const isElectronContext = typeof window.require !== 'undefined' || 
                             typeof window.electronAPI !== 'undefined' ||
                             navigator.userAgent.includes('Electron');
    
    isElectronMode = hasElectronMethods;
    
    console.log('🔍 Detección de modo:');
    console.log('  - hasElectronAPI:', hasElectronAPI);
    console.log('  - hasElectronMethods:', hasElectronMethods);
    console.log('  - isElectronContext:', isElectronContext);
    console.log('  - Final mode:', isElectronMode ? 'Electron (Build)' : 'Desenvolvimento (Fetch)');
    
    if (isElectronContext && !hasElectronMethods) {
        console.warn('⚠️ Detectado contexto Electron pero API no disponible. Puede ser un problema de preload.');
    }
    
    return isElectronMode;
}

// Inicializar referências DOM
function inicializarElementos() {
    elementos.form = document.getElementById('form-produto');
    elementos.inputNome = document.getElementById('nome');
    elementos.inputQuantidade = document.getElementById('quantidade');
    elementos.tabelaProdutos = document.getElementById('tabela-produtos');
    elementos.formTitle = document.getElementById('form-title');
    
    // Debug: verificar que los elementos existen y están habilitados
    console.log('🔧 Elementos DOM encontrados:');
    console.log('  - form:', !!elementos.form);
    console.log('  - inputNome:', !!elementos.inputNome, elementos.inputNome?.disabled);
    console.log('  - inputQuantidade:', !!elementos.inputQuantidade, elementos.inputQuantidade?.disabled);
    console.log('  - tabelaProdutos:', !!elementos.tabelaProdutos);
    console.log('  - formTitle:', !!elementos.formTitle);
    
    // Verificar si hay eventos que bloqueen la entrada
    if (elementos.inputNome) {
        elementos.inputNome.disabled = false;
        elementos.inputNome.readOnly = false;
        console.log('✅ Campo nome habilitado');
    }
    
    if (elementos.inputQuantidade) {
        elementos.inputQuantidade.disabled = false;
        elementos.inputQuantidade.readOnly = false;
        console.log('✅ Campo quantidade habilitado');
    }
}

// Funções de API que funcionam en ambos modos
async function obterProdutos() {
    try {
        console.log('📊 Obtendo produtos - Modo:', isElectronMode ? 'Electron' : 'Fetch');
        
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.getProdutos) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            console.log('🔧 Usando window.electronAPI.getProdutos()');
            const result = await window.electronAPI.getProdutos(); // Ahora es async
            console.log('📋 Resultado electron:', result);
            
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } else {
            // Modo desarrollo (fetch)
            console.log('🌐 Usando fetch para:', `${API_BASE}/produtos`);
            const res = await fetch(`${API_BASE}/produtos`);
            if (!res.ok) {
                throw new Error(`Erro HTTP: ${res.status}`);
            }
            return await res.json();
        }
    } catch (error) {
        console.error('❌ Erro ao obter produtos:', error);
        mostrarMensagemErro('Erro ao carregar os produtos: ' + error.message);
        return [];
    }
}

async function adicionarProduto(produto) {
    try {
        console.log('➕ Adicionando produto - Modo:', isElectronMode ? 'Electron' : 'Fetch');
        console.log('📦 Dados do produto:', produto);
        
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.createProduto) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            console.log('🔧 Usando window.electronAPI.createProduto()');
            const result = await window.electronAPI.createProduto(produto); // Ahora es async
            console.log('📋 Resultado electron:', result);
            
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } else {
            // Modo desarrollo (fetch)
            console.log('🌐 Usando fetch para:', `${API_BASE}/produtos`);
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
        console.error('❌ Erro ao adicionar produto:', error);
        mostrarMensagemErro('Erro ao adicionar produto: ' + error.message);
        throw error;
    }
}

async function removerProdutoAPI(id) {
    try {
        console.log('🗑️ Removendo produto - Modo:', isElectronMode ? 'Electron' : 'Fetch');
        console.log('📦 ID:', id);
        
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.deleteProduto) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            console.log('🔧 Usando window.electronAPI.deleteProduto()');
            const result = await window.electronAPI.deleteProduto(id); // Añadir await
            console.log('📋 Resultado electron:', result);
            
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
        console.error('❌ Erro ao excluir produto:', error);
        mostrarMensagemErro('Erro ao excluir o produto: ' + error.message);
        throw error;
    }
}

async function atualizarProduto(id, produto) {
    try {
        console.log('🔄 Atualizando produto - Modo:', isElectronMode ? 'Electron' : 'Fetch');
        console.log('📦 ID:', id, 'Dados:', produto);
        
        if (isElectronMode) {
            // Modo Electron (build)
            if (!window.electronAPI || !window.electronAPI.updateProduto) {
                throw new Error('API Electron não disponível. Verificar preload.js');
            }
            
            console.log('🔧 Usando window.electronAPI.updateProduto()');
            const result = await window.electronAPI.updateProduto(id, produto); // Añadir await
            console.log('📋 Resultado electron:', result);
            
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
        console.error('❌ Erro ao atualizar produto:', error);
        mostrarMensagemErro('Erro ao atualizar produto: ' + error.message);
        throw error;
    }
}

// Funções de utilidade
function mostrarMensagemErro(mensagem) {
    // Alerta simples por enquanto, pode ser melhorado com toast notifications
    alert(`Erro: ${mensagem}`);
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
        console.log('📊 Iniciando carregamento dos produtos...');
        const produtos = await obterProdutos();
        console.log('📦 Produtos carregados:', produtos.length);
        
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
        
        console.log('✅ Tabela renderizada com sucesso');
    } catch (error) {
        console.error('Erro ao desenhar tabela:', error);
        elementos.tabelaProdutos.innerHTML = '<tr><td colspan="3" style="text-align: center; color: red;">Erro ao carregar produtos</td></tr>';
    }
}

async function excluirProduto(id) {
    if (!confirm('Tem certeza de que deseja excluir este produto?')) {
        return;
    }
    
    try {
        await removerProdutoAPI(id);
        
        // Se estava editando esse item, cancela edição
        if (indiceEditando === id) {
            limparFormulario();
        }
        
        await desenharTabela();
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
    }
}

// Event Listeners e inicialização
function inicializarEventListeners() {
    elementos.form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const nome = elementos.inputNome.value.trim();
        const quantidade = elementos.inputQuantidade.value.trim();
        
        console.log('📝 Dados do formulário:', { nome, quantidade });
        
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
            } else {
                // Adicionar novo produto
                await adicionarProduto(dadosProduto);
            }
            
            await desenharTabela();
            limparFormulario();
        } catch (error) {
            // O erro já é tratado nas funções de API
            console.error('Erro no formulário:', error);
        }
    });
    
    // Debug: Adicionar eventos de test para los campos
    if (elementos.inputNome) {
        elementos.inputNome.addEventListener('input', function(e) {
            console.log('📝 Input nome:', e.target.value);
        });
        elementos.inputNome.addEventListener('focus', function() {
            console.log('🎯 Nome field focused');
        });
    }
    
    if (elementos.inputQuantidade) {
        elementos.inputQuantidade.addEventListener('input', function(e) {
            console.log('🔢 Input quantidade:', e.target.value);
        });
        elementos.inputQuantidade.addEventListener('focus', function() {
            console.log('🎯 Quantidade field focused');
        });
    }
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
        
        console.log('✅ Aplicação inicializada com sucesso');
    } catch (error) {
        console.error('❌ Erro ao inicializar aplicação:', error);
        mostrarMensagemErro('Erro ao inicializar a aplicação: ' + error.message);
    }
}

// Iniciar quando a página carrega
window.addEventListener('DOMContentLoaded', inicializarApp);