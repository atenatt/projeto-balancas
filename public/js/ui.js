import { getIconeSetor } from './config.js';

const DOM = {
    loginScreen: document.getElementById('login-screen'),
    appScreen: document.getElementById('app-screen'),
    loginForm: document.getElementById('login-form'),
    inputNome: document.getElementById('input-nome'),
    inputLoginPin: document.getElementById('input-login-pin'),
    loginError: document.getElementById('login-error'),
    btnLogin: document.getElementById('btn-login'),
    btnLogout: document.getElementById('btn-logout'),
    storeNav: document.getElementById('store-nav'),
    statusContainer: document.getElementById('status-container')
};

let contextoEnvio = { loja: null, balanca: null, setor: null };

// Balanças que tiveram conexão verificada com sucesso (liberadas para envio)
const balancasVerificadas = new Set();

// Marca uma balança como verificada (conexão OK) — libera o envio de carga
export function marcarBalancaVerificada(loja, balanca) {
    balancasVerificadas.add(`${loja}_${balanca}`);
}

// Verifica se a balança já teve a conexão confirmada
export function balancaEstaVerificada(loja, balanca) {
    return balancasVerificadas.has(`${loja}_${balanca}`);
}

// ==========================================
// TELA DE LOGIN <-> APP
// ==========================================
export function showLoginScreen(message = '') {
    DOM.loginScreen.style.display = 'flex';
    DOM.appScreen.style.display = 'none';
    if (message) {
        const loginError = document.getElementById('login-error');
        loginError.textContent = message;
        loginError.style.display = 'block';
    } else {
        const loginError = document.getElementById('login-error');
        loginError.style.display = 'none';
    }
    const inputPin = document.getElementById('input-login-pin');
    inputPin.value = '';
    setLoginLoading(false);
}

export function showAppScreen() {
    DOM.loginScreen.style.display = 'none';
    DOM.appScreen.style.display = 'block';
}

export function setLoginLoading(isLoading) {
    DOM.btnLogin.disabled = isLoading;
    DOM.btnLogin.textContent = isLoading ? 'Entrando...' : 'Entrar';
}

// ==========================================
// SELETOR DE LOJA (NAVEGAÇÃO PARA O ADMIN)
// ==========================================
export function popularSeletorLojas(lojasIds, onLojaClick) {
    DOM.storeNav.innerHTML = '';
    DOM.storeNav.style.display = 'flex';

    lojasIds.forEach(id => {
        const btn = document.createElement('button');
        btn.className = 'btn-store-nav';
        btn.textContent = `Loja ${id}`;

        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-store-nav').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            onLojaClick(id);
        });

        DOM.storeNav.appendChild(btn);
    });
}

export function ocultarSeletorDeLoja() {
    DOM.storeNav.style.display = 'none';
}

export function esconderBotaoTrocarLoja() {
    // Mantido vazio para não quebrar o app.js
}

export function toggleView(showStore, loja = '') {
    if (showStore) {
        DOM.statusContainer.style.display = 'grid';
    } else {
        DOM.statusContainer.style.display = 'none';
        DOM.statusContainer.innerHTML = '';
    }
}

export function showMessage(htmlMessage) {
    DOM.statusContainer.innerHTML = htmlMessage;
}

// Exibe uma mensagem em formato de card padronizado
export function mostrarMensagemCard(titulo, mensagem, tipo = 'error') {
    DOM.statusContainer.innerHTML = '';

    const card = document.createElement('div');
    card.className = `result-card ${tipo === 'success' ? 'result-success' : 'result-error'}`;

    const icone = tipo === 'success' ? 'ℹ️' : '⚠️';

    card.innerHTML = `
        <div class="result-icon">${icone}</div>
        <h4>${titulo}</h4>
        <p>${mensagem}</p>
    `;

    DOM.statusContainer.appendChild(card);
}

// Regras visuais do MGV
function interpretarStatus(codigoEstado) {
    switch (codigoEstado) {
        case 1: return { texto: 'Atualizada', classeCard: 'bar-online', classeInd: 'indicator-online', classeDot: 'dot-online' };
        case 2: return { texto: 'Desatualizada', classeCard: 'bar-offline', classeInd: 'indicator-offline', classeDot: 'dot-offline' };
        case 3: return { texto: 'Falha Com.', classeCard: 'bar-offline', classeInd: 'indicator-offline', classeDot: 'dot-offline' };
        case 4: return { texto: 'Desativada', classeCard: 'bar-offline', classeInd: 'indicator-offline', classeDot: 'dot-offline' };
        default: return { texto: 'Desconhecida', classeCard: 'bar-offline', classeInd: 'indicator-offline', classeDot: 'dot-offline' };
    }
}

// Constrói os cards na tela.
// O envio de carga NÃO é um botão aqui: ele só aparece no card de resultado
// após a verificação de conexão ser bem-sucedida (regra obrigatória).
export function renderCards(balancasConfig, arrayBalancasMGV, lojaSelecionada, onVerificarConexaoClick) {
    DOM.statusContainer.innerHTML = '';

    balancasConfig.forEach(balancaConfig => {
        const dadosAPI = arrayBalancasMGV.find(b => b.Codigo == balancaConfig.id);
        const codigoEstado = dadosAPI ? dadosAPI.EstadoAtual : 0;
        const statusInfo = interpretarStatus(codigoEstado);
        const ipBalanca = dadosAPI ? dadosAPI.EnderecoIP : null;

        const card = document.createElement('div');
        card.className = 'scale-card';

        const statusClasse = codigoEstado === 1 ? 'online' : 'offline';

        card.innerHTML = `
            <div class="card-top-bar ${statusInfo.classeCard}"></div>
            <div class="card-header">
                <h3 class="${statusClasse}">Balança ${balancaConfig.id}</h3>
                <div class="status-indicator ${statusInfo.classeInd}">
                    <span class="status-dot ${statusInfo.classeDot}"></span>
                    ${statusInfo.texto}
                </div>
            </div>
            <div class="card-body">
                <p><span class="setor-icon">${getIconeSetor(balancaConfig.setor)}</span> <strong>${balancaConfig.setor}</strong></p>
                ${dadosAPI ? `<small style="color:#888; display:block; margin-bottom: 10px;">IP: ${ipBalanca || 'N/A'}</small>` : ''}

                <div class="card-actions">
                    <button class="btn-verificar-conexao ${statusClasse}" data-ip="${ipBalanca || ''}" ${ipBalanca ? '' : 'disabled title="IP não disponível"'}>
                        📡 Verificar Conexão
                    </button>
                </div>
            </div>
        `;

        if (ipBalanca) {
            card.querySelector('.btn-verificar-conexao').addEventListener('click', () => {
                onVerificarConexaoClick(ipBalanca, lojaSelecionada, balancaConfig.id, balancaConfig.setor);
            });
        }

        DOM.statusContainer.appendChild(card);
    });
}

// ==========================================
// CARD DE RESULTADO DA VERIFICAÇÃO DE CONEXÃO
// ==========================================
export function mostrarResultadoConexao(resultado, balancaId, setor, onEnviarCarga) {
    // Remove cards de resultado anteriores
    document.querySelectorAll('.result-card').forEach(el => el.remove());

    const resultCard = document.createElement('div');
    resultCard.className = `result-card ${resultado.conectado ? 'result-success' : 'result-error'}`;

    const icone = resultado.conectado ? '✅' : '❌';
    const titulo = resultado.conectado ? 'Conexão OK' : 'Falha na Conexão';

    let acoesHtml = '';
    if (resultado.conectado) {
        acoesHtml = `
            <button class="btn-resultado-enviar" data-balanca="${balancaId}" data-setor="${setor}">
                🚀 Enviar Carga Agora
            </button>
        `;
    } else {
        acoesHtml = `
            <div class="result-orientacao">
                <p>⚠️ <strong>Orientações para resolver:</strong></p>
                <ol>
                    <li><strong>Mude a balança de local</strong>, para melhorar a conexão Wi-Fi</li>
                    <li><strong>Verifique se a setinha de rede está fixa no painel da balança</strong> — isso indica que a balança está com rede estável</li>
                    <li><strong>Remova o equipamento da energia</strong> e aguarde um pouco</li>
                </ol>
                <p class="result-bloqueio">🔒 Envio de carga bloqueado por 5 minutos.</p>
            </div>
        `;
    }

    resultCard.innerHTML = `
        <div class="result-icon">${icone}</div>
        <h4>${titulo}</h4>
        <p>${resultado.message}</p>
        ${acoesHtml}
    `;

    if (resultado.conectado) {
        resultCard.querySelector('.btn-resultado-enviar').addEventListener('click', () => {
            onEnviarCarga(balancaId, setor);
        });
    }

    // Insere o card de resultado no topo do container
    DOM.statusContainer.prepend(resultCard);
}

// ==========================================
// CARD DE CONSULTA DE PRODUTO / ITEM
// ==========================================
export function mostrarCardItem(item, onVoltar) {
    // Remove cards de resultado/opções anteriores
    document.querySelectorAll('.result-card, .charge-card, .item-card').forEach(el => el.remove());

    // Esconde o header e a navegação de lojas ao abrir o card de item
    const header = document.querySelector('header');
    const storeNav = document.getElementById('store-nav');
    if (header) header.style.display = 'none';
    if (storeNav) storeNav.style.display = 'none';

    // Formata preço (ex: 37.9000 -> R$ 37,90)
    function formatarPreco(valor) {
        if (valor === null || valor === undefined) return '—';
        return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
    }

    const temValidade = item.AtivaImprDataValidade || item.AtivaImprDataEmbalagem;
    const temNutricional = item.CodInfoNutricional !== null && item.CodInfoNutricional !== undefined;
    const temInfoExtra = item.CodInfoExtra !== null && item.CodInfoExtra !== undefined;

    const card = document.createElement('div');
    card.className = 'item-card';

    card.innerHTML = `
        <div class="item-header">
            <button class="charge-close" title="Fechar">✕</button>
            <h3>${item.Descritivo1aLinha || 'Item sem nome'}</h3>
            <p class="item-codigo">Código: <strong>${item.Codigo}</strong></p>
        </div>

        <div class="item-body">
            <div class="item-preco-principal">
                <span class="item-preco-label">Preço</span>
                <span class="item-preco-valor">${formatarPreco(item.Preco)}</span>
            </div>

            <div class="item-grid">
                <div class="item-info">
                    <span class="item-info-label">💰 Preço Promocional</span>
                    <span class="item-info-valor">${formatarPreco(item.PrecoPromocional)}</span>
                </div>
                <div class="item-info">
                    <span class="item-info-label">📅 Validade</span>
                    <span class="item-info-valor">${temValidade ? `Sim (${item.DiasValidade} dias)` : 'Não'}</span>
                </div>
                <div class="item-info">
                    <span class="item-info-label">🍎 Nutricional</span>
                    <span class="item-info-valor">${temNutricional ? '✅ Cadastrado' : '❌ Não cadastrado'}</span>
                </div>
                <div class="item-info">
                    <span class="item-info-label">ℹ️ Info Extra</span>
                    <span class="item-info-valor">${temInfoExtra ? '✅ Cadastrado' : '❌ Não cadastrado'}</span>
                </div>
            </div>

            ${item.ListaDeBalancaAssociadas && item.ListaDeBalancaAssociadas.length > 0 ? `
                <div class="item-balancas">
                    <span class="item-info-label">⚖️ Balanças associadas:</span>
                    <div class="item-balancas-list">
                        ${item.ListaDeBalancaAssociadas.map(b => `<span class="item-balanca-chip">Balança ${b}</span>`).join('')}
                    </div>
                </div>
            ` : ''}
        </div>

        <button class="btn-resultado-voltar">🏠 Voltar</button>
    `;

    card.querySelector('.charge-close').addEventListener('click', () => {
        restaurarHeader();
        onVoltar();
    });
    card.querySelector('.btn-resultado-voltar').addEventListener('click', () => {
        restaurarHeader();
        onVoltar();
    });

    DOM.statusContainer.innerHTML = '';
    DOM.statusContainer.appendChild(card);
}

// Restaura o header e a navegação de lojas ao sair do card de item
function restaurarHeader() {
    const header = document.querySelector('header');
    const storeNav = document.getElementById('store-nav');
    if (header) header.style.display = '';
    if (storeNav) storeNav.style.display = '';
}

// ==========================================
// CARD DE GERENCIAMENTO DE USUÁRIOS (ADMIN)
// ==========================================
export function mostrarCardUsuarios(usuarios, onEditar, onExcluir, onNovo) {
    // Remove cards anteriores
    document.querySelectorAll('.result-card, .charge-card, .item-card, .user-card').forEach(el => el.remove());

    // Esconde o header e a navegação de lojas
    const header = document.querySelector('header');
    const storeNav = document.getElementById('store-nav');
    if (header) header.style.display = 'none';
    if (storeNav) storeNav.style.display = 'none';

    const card = document.createElement('div');
    card.className = 'user-card';

    const roleLabels = { admin: 'Admin', gerente: 'Gerente', supervisor: 'Supervisor' };

    card.innerHTML = `
        <div class="user-header">
            <h3>👤 Gerenciar Usuários</h3>
            <button class="btn-user-novo" title="Novo Usuário">➕ Novo Usuário</button>
        </div>
        <div class="user-list">
            ${usuarios.map(u => `
                <div class="user-row">
                    <div class="user-info">
                        <strong>${u.nome}</strong>
                        <span class="user-role ${u.role}">${roleLabels[u.role] || u.role}</span>
                        ${u.loja ? `<span class="user-loja">Loja ${u.loja}</span>` : '<span class="user-loja">Todas as lojas</span>'}
                        ${u.setores && u.setores.length > 0 ? `<span class="user-setores">${u.setores.join(', ')}</span>` : ''}
                    </div>
                    <div class="user-actions">
                        <button class="btn-user-edit" data-id="${u.id}" title="Editar">✏️</button>
                        <button class="btn-user-delete" data-id="${u.id}" title="Excluir">🗑️</button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;

    DOM.statusContainer.innerHTML = '';
    DOM.statusContainer.appendChild(card);

    // Botão Novo Usuário
    card.querySelector('.btn-user-novo').addEventListener('click', () => onNovo());

    // Botões de editar
    card.querySelectorAll('.btn-user-edit').forEach(btn => {
        btn.addEventListener('click', () => onEditar(parseInt(btn.dataset.id)));
    });

    // Botões de excluir
    card.querySelectorAll('.btn-user-delete').forEach(btn => {
        btn.addEventListener('click', () => onExcluir(parseInt(btn.dataset.id)));
    });
}

// Formulário para criar ou editar um usuário
export function mostrarCardUsuarioForm(usuario, lojas, onSalvar, onVoltar) {
    // Remove cards anteriores
    document.querySelectorAll('.result-card, .charge-card, .item-card, .user-card').forEach(el => el.remove());

    const isEdicao = usuario && usuario.id;
    const titulo = isEdicao ? 'Editar Usuário' : 'Novo Usuário';

    const lojasOptions = Object.keys(lojas).map(l => {
        const selected = usuario && usuario.loja && String(usuario.loja) === l ? 'selected' : '';
        return `<option value="${l}" ${selected}>Loja ${l}</option>`;
    }).join('');

    const roleOptions = ['admin', 'gerente', 'supervisor'].map(r => {
        const selected = usuario && usuario.role === r ? 'selected' : '';
        return `<option value="${r}" ${selected}>${r === 'admin' ? 'Admin' : r === 'gerente' ? 'Gerente' : 'Supervisor'}</option>`;
    }).join('');

    const setoresDisponiveis = ['Açougue', 'Frios', 'Rotisseria', 'Hortifruti'];
    const setoresUsuario = usuario && usuario.setores ? usuario.setores : [];
    const setoresCheckboxes = setoresDisponiveis.map(s => {
        const checked = setoresUsuario.includes(s) ? 'checked' : '';
        return `<label class="user-setor-check"><input type="checkbox" name="setor" value="${s}" ${checked}> ${s}</label>`;
    }).join('');

    const card = document.createElement('div');
    card.className = 'user-card';

    card.innerHTML = `
        <div class="user-header">
            <h3>${titulo}</h3>
            <button class="charge-close" title="Fechar">✕</button>
        </div>
        <form id="user-form" class="user-form" autocomplete="off">
            <div class="user-form-group">
                <label for="user-nome">Nome *</label>
                <input type="text" id="user-nome" name="nome" value="${usuario ? usuario.nome : ''}" required autocomplete="off">
            </div>
            <div class="user-form-group">
                <label for="user-pin">PIN *</label>
                <input type="password" id="user-pin" name="pin" placeholder="${isEdicao ? 'Deixe em branco para manter' : ''}" autocomplete="new-password">
            </div>
            <div class="user-form-group">
                <label for="user-role">Role *</label>
                <select id="user-role" name="role" required>
                    ${roleOptions}
                </select>
            </div>
            <div class="user-form-group">
                <label for="user-loja">Loja</label>
                <select id="user-loja" name="loja">
                    <option value="">Todas as lojas</option>
                    ${lojasOptions}
                </select>
            </div>
            <div class="user-form-group">
                <label>Setores (para Supervisor)</label>
                <div class="user-setores-check">${setoresCheckboxes}</div>
            </div>
            <div class="user-form-actions">
                <button type="submit" class="btn-user-salvar">💾 Salvar</button>
                <button type="button" class="btn-user-cancelar">🏠 Cancelar</button>
            </div>
        </form>
    `;

    DOM.statusContainer.innerHTML = '';
    DOM.statusContainer.appendChild(card);

    // Fecha o card (volta à lista)
    const fecharCard = () => {
        restaurarHeader();
        onVoltar();
    };

    card.querySelector('.charge-close').addEventListener('click', fecharCard);
    card.querySelector('.btn-user-cancelar').addEventListener('click', fecharCard);

    // Submissão do formulário
    card.querySelector('#user-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const setoresSelecionados = Array.from(e.target.querySelectorAll('input[name="setor"]:checked')).map(cb => cb.value);

        const dados = {
            nome: formData.get('nome').trim(),
            pin: formData.get('pin'),
            role: formData.get('role'),
            loja: formData.get('loja') || null,
            setores: setoresSelecionados.length > 0 ? setoresSelecionados : null
        };

        onSalvar(dados);
    });
}

// ==========================================
// CARD DE RESULTADO DO ENVIO DE CARGA
// ==========================================
export function mostrarResultadoEnvio(resultado, balancaId, onVoltar) {
    // Remove cards de resultado/opções anteriores
    document.querySelectorAll('.result-card, .charge-card').forEach(el => el.remove());

    const ok = resultado.success;

    const resultCard = document.createElement('div');
    resultCard.className = `result-card ${ok ? 'result-success' : 'result-error'}`;

    const icone = ok ? '✅' : '⚠️';
    const titulo = ok ? 'Carga enviada!' : 'Falha no envio';

    resultCard.innerHTML = `
        <div class="result-icon">${icone}</div>
        <h4>${titulo}</h4>
        <p>${resultado.message}</p>
        <button class="btn-resultado-voltar">🏠 Voltar à página principal</button>
    `;

    resultCard.querySelector('.btn-resultado-voltar').addEventListener('click', () => {
        onVoltar();
    });

    DOM.statusContainer.innerHTML = '';
    DOM.statusContainer.appendChild(resultCard);
}

// ==========================================
// CARD DE ENVIO DE CARGA (ESTILO SHOW DO MILHÃO)
// ==========================================
// Definição das opções de carga (configurável)
const OPCOES_CARGA = [
    { id: 'preco', texto: 'Alteração de preço', opcoes: '032', descricao: 'Carga de itens alterados' },
    { id: 'nutricional', texto: 'Informação extra ou nutricional', opcoes: '041051261', descricao: 'Carga de informação extra/nutricional' },
    { id: 'teclado', texto: 'Carga de teclado', opcoes: '121261', descricao: 'Carga de teclado' },
    { id: 'completa', texto: 'Carga de itens completa', opcoes: '031261', descricao: 'Carga completa (demorada)' }
];

// Exibe o card de opções de envio (estilo show do milhão, sem backdrop)
export function mostrarCardOpcoesEnvio(loja, balanca, setor, onConfirmar) {
    contextoEnvio = { loja, balanca, setor };

    const card = document.createElement('div');
    card.className = 'charge-card';

    card.innerHTML = `
        <div class="charge-header">
            <button class="charge-close" title="Fechar">✕</button>
            <h3>Balança ${balanca}</h3>
            <p class="charge-setor">${getIconeSetor(setor)} ${setor}</p>
        </div>
        <h4 class="charge-question">O que deseja enviar?</h4>
        <div class="charge-options">
            ${OPCOES_CARGA.map((opcao, index) => `
                <button class="charge-option" data-opcoes="${opcao.opcoes}">
                    <span class="charge-option-numero">${index + 1}</span>
                    <span class="charge-option-texto">
                        <strong>${opcao.texto}</strong>
                        <small>${opcao.descricao}</small>
                    </span>
                </button>
            `).join('')}
        </div>
    `;

    DOM.statusContainer.innerHTML = '';
    DOM.statusContainer.appendChild(card);

    // Fecha o card (volta à tela anterior)
    card.querySelector('.charge-close').addEventListener('click', () => {
        DOM.statusContainer = document.getElementById('status-container');
        DOM.statusContainer.innerHTML = '';
        // Recarrega a loja para voltar aos cards
        onConfirmar(null, null, null, null, true); // sinaliza cancelamento
    });

    // Botões de opções
    card.querySelectorAll('.charge-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const opcoes = btn.dataset.opcoes;
            onConfirmar(loja, balanca, setor, opcoes);
        });
    });
}

export function getContextoEnvio() {
    return contextoEnvio;
}