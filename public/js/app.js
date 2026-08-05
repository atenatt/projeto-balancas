import { masterLojas } from './config.js';
import { fetchStatusBalancas, enviarCargaBalanca } from './api.js';
import { toggleView, showMessage, renderCards, openModal, closeModal, getModalData } from './ui.js';

const storeSelect = document.getElementById('storeSelect');
const btnVoltar = document.getElementById('btn-voltar');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const btnConfirmarCarga = document.getElementById('btn-confirmar-carga');

// Fluxo 1: Selecionar uma Loja
storeSelect.addEventListener('change', async function() {
    const lojaSelecionada = this.value;
    if (!lojaSelecionada) return;

    toggleView(true, lojaSelecionada);
    showMessage('<h3>Carregando dados do servidor MGV...</h3>');

    const balancasConfig = masterLojas[lojaSelecionada] || [];
    
    // Chama a API
    const result = await fetchStatusBalancas(lojaSelecionada);
    
    if (!result.success) {
        showMessage(`<h3 style="color:red">${result.message}</h3>`);
        return;
    }

    const arrayBalancasMGV = result.data.detalhesDaBalanca || result.data || [];
    
    // Passa a função openModal como callback para os botões dos cards
    renderCards(balancasConfig, arrayBalancasMGV, lojaSelecionada, openModal);
});

// Fluxo 2: Voltar para tela inicial
btnVoltar.addEventListener('click', function() {
    storeSelect.value = '';
    toggleView(false);
});

// Fluxo 3: Cancelar Carga
btnFecharModal.addEventListener('click', closeModal);

// Fluxo 4: Confirmar Carga
btnConfirmarCarga.addEventListener('click', async function() {
    const { loja, balanca, pin } = getModalData();

    if (!pin) {
        alert("Digite o PIN de autorização.");
        return;
    }

    // Chama a API de Carga
    const result = await enviarCargaBalanca(loja, balanca, pin);
    
    alert(result.message);
    if (result.success) {
        closeModal();
    }
});