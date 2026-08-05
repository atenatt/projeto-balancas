import { getIconeSetor } from './config.js';

const DOM = {
    loginScreen: document.getElementById('login-screen'),
    appScreen: document.getElementById('app-screen'),
    loginForm: document.getElementById('login-form'),
    inputNome: document.getElementById('input-nome'),
    inputLoginPin: document.getElementById('input-login-pin'),
    loginError: document.getElementById('login-error'),
    btnLogin: document.getElementById('btn-login'),
    userBadge: document.getElementById('user-badge'),
    btnLogout: document.getElementById('btn-logout'),
    storeNav: document.getElementById('store-nav'), // Novo contêiner de botões
    statusContainer: document.getElementById('status-container'),
    modal: document.getElementById('modal-overlay'),
    lblLoja: document.getElementById('lbl-loja'),
    lblBalanca: document.getElementById('lbl-balanca'),
    lblSetor: document.getElementById('lbl-setor'),
    btnConfirmarCarga: document.getElementById('btn-confirmar-carga')
};

let modalContext = { loja: null, balanca: null };

// ==========================================
// TELA DE LOGIN <-> APP
// ==========================================
export function showLoginScreen(message = '') {
    DOM.loginScreen.style.display = 'flex';
    DOM.appScreen.style.display = 'none';
    if (message) {
        DOM.loginError.textContent = message;
        DOM.loginError.style.display = 'block';
    } else {
        DOM.loginError.style.display = 'none';
    }
    DOM.inputLoginPin.value = '';
    setLoginLoading(false);
}

export function showAppScreen(user) {
    DOM.loginScreen.style.display = 'none';
    DOM.appScreen.style.display = 'block';
    renderUserBadge(user);
}

export function setLoginLoading(isLoading) {
    DOM.btnLogin.disabled = isLoading;
    DOM.btnLogin.textContent = isLoading ? 'Entrando...' : 'Entrar';
}

export function renderUserBadge(user) {
    let papel = '';
    if (user.role === 'admin') {
        papel = 'Administrador Geral';
    } else if (user.role === 'gerente') {
        papel = `Gerente - Loja ${user.loja}`;
    } else {
        papel = `Supervisor - Loja ${user.loja} - ${user.setores.join(', ')}`;
    }
    DOM.userBadge.innerHTML = `<strong>${user.nome}</strong><span>${papel}</span>`;
}

// ==========================================
// SELETOR DE LOJA (NAVEGAÇÃO PARA O ADMIN)
// ==========================================
export function popularSeletorLojas(lojasIds, onLojaClick) {
    DOM.storeNav.innerHTML = '';
    DOM.storeNav.style.display = 'flex'; // Exibe a barra para o admin
    
    lojasIds.forEach(id => {
        const btn = document.createElement('button');
        btn.className = 'btn-store-nav';
        btn.textContent = `Loja ${id}`;
        
        btn.addEventListener('click', () => {
            // Remove a classe 'active' de todos os botões e coloca no botão clicado
            document.querySelectorAll('.btn-store-nav').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            onLojaClick(id);
        });
        
        DOM.storeNav.appendChild(btn);
    });
}

export function ocultarSeletorDeLoja() {
    DOM.storeNav.style.display = 'none'; // Esconde para gerente/supervisor
}

export function esconderBotaoTrocarLoja() {
    // Essa função não faz mais nada pois removemos o botão "voltar", mas deixamos ela aqui 
    // vazia para não quebrar o app.js que ainda a chama.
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
// `podeOperar(balancaConfig)` decide se o botão de forçar carga fica ativo para o usuário logado.
export function renderCards(balancasConfig, arrayBalancasMGV, lojaSelecionada, podeOperar, onForcarCargaClick) {
    DOM.statusContainer.innerHTML = '';

    balancasConfig.forEach(balancaConfig => {
        const dadosAPI = arrayBalancasMGV.find(b => b.Codigo == balancaConfig.id);
        const codigoEstado = dadosAPI ? dadosAPI.EstadoAtual : 0;
        const statusInfo = interpretarStatus(codigoEstado);
        const autorizado = podeOperar(balancaConfig);

        const card = document.createElement('div');
        card.className = 'scale-card';

        card.innerHTML = `
            <div class="card-top-bar ${statusInfo.classeCard}"></div>
            <div class="card-header">
                <h3>Balança ${balancaConfig.id}</h3>
                <div class="status-indicator ${statusInfo.classeInd}">
                    <span class="status-dot ${statusInfo.classeDot}"></span>
                    ${statusInfo.texto}
                </div>
            </div>
            <div class="card-body">
                <p><span class="setor-icon">${getIconeSetor(balancaConfig.setor)}</span> <strong>${balancaConfig.setor}</strong></p>
                ${dadosAPI ? `<small style="color:#888; display:block; margin-bottom: 10px;">IP: ${dadosAPI.EnderecoIP || 'N/A'}</small>` : ''}

                <button class="btn-forcar ${autorizado ? '' : 'btn-forcar-bloqueado'}" data-id="${balancaConfig.id}" ${autorizado ? '' : 'disabled title="Fora do seu setor autorizado"'}>
                    ${autorizado ? '🔄 Forçar Carga' : '🔒 Sem permissão'}
                </button>
            </div>
        `;

        if (autorizado) {
            card.querySelector('.btn-forcar').addEventListener('click', () => {
                onForcarCargaClick(lojaSelecionada, balancaConfig.id, balancaConfig.setor);
            });
        }

        DOM.statusContainer.appendChild(card);
    });
}

// ==========================================
// MODAL DE CONFIRMAÇÃO (sem PIN — sessão já autenticada)
// ==========================================
export function openModal(loja, balanca, setor) {
    modalContext = { loja, balanca };
    DOM.lblLoja.textContent = loja;
    DOM.lblBalanca.textContent = balanca;
    DOM.lblSetor.textContent = setor;
    DOM.modal.style.display = 'flex';
}

export function closeModal() {
    DOM.modal.style.display = 'none';
    modalContext = { loja: null, balanca: null };
}

export function getModalContext() {
    return modalContext;
}