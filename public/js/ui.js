import { getIconeSetor } from './config.js';

const DOM = {
    selectorContainer: document.getElementById('selector-container'),
    activeStoreHeader: document.getElementById('active-store-header'),
    statusContainer: document.getElementById('status-container'),
    storeTitle: document.getElementById('store-title'),
    modal: document.getElementById('modal-overlay'),
    lblLoja: document.getElementById('lbl-loja'),
    lblBalanca: document.getElementById('lbl-balanca'),
    inputPin: document.getElementById('input-pin'),
    hiddenLoja: document.getElementById('hidden-loja'),
    hiddenBalanca: document.getElementById('hidden-balanca')
};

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

// Alterna entre a visão de "Escolher Loja" e a visão de "Cards da Loja"
export function toggleView(showStore, loja = '') {
    if (showStore) {
        DOM.selectorContainer.style.display = 'none';
        DOM.activeStoreHeader.style.display = 'flex';
        DOM.statusContainer.style.display = 'grid';
        DOM.storeTitle.textContent = `Balanças da Loja ${loja}`;
    } else {
        DOM.selectorContainer.style.display = 'block';
        DOM.activeStoreHeader.style.display = 'none';
        DOM.statusContainer.style.display = 'none';
        DOM.statusContainer.innerHTML = '';
    }
}

export function showMessage(htmlMessage) {
    DOM.statusContainer.innerHTML = htmlMessage;
}

// Constrói os cards na tela
export function renderCards(balancasConfig, arrayBalancasMGV, lojaSelecionada, onForcarCargaClick) {
    DOM.statusContainer.innerHTML = '';

    balancasConfig.forEach(balancaConfig => {
        const dadosAPI = arrayBalancasMGV.find(b => b.Codigo == balancaConfig.id);
        const codigoEstado = dadosAPI ? dadosAPI.EstadoAtual : 0; 
        const statusInfo = interpretarStatus(codigoEstado);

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
                
                <button class="btn-forcar" data-id="${balancaConfig.id}">
                    🔄 Forçar Carga
                </button>
            </div>
        `;
        
        // Adiciona evento no botão recém criado
        card.querySelector('.btn-forcar').addEventListener('click', () => {
            onForcarCargaClick(lojaSelecionada, balancaConfig.id);
        });

        DOM.statusContainer.appendChild(card);
    });
}

// Controle do Modal
export function openModal(loja, balanca) {
    DOM.lblLoja.textContent = loja;
    DOM.lblBalanca.textContent = balanca;
    DOM.hiddenLoja.value = loja;
    DOM.hiddenBalanca.value = balanca;
    DOM.inputPin.value = '';
    DOM.modal.style.display = 'flex';
    DOM.inputPin.focus();
}

export function closeModal() {
    DOM.modal.style.display = 'none';
}

export function getModalData() {
    return {
        loja: DOM.hiddenLoja.value,
        balanca: DOM.hiddenBalanca.value,
        pin: DOM.inputPin.value
    };
}