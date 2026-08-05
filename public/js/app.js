import { fetchConfigLojas, fetchStatusBalancas, enviarCargaBalanca } from './api.js';
import {
    toggleView, showMessage, renderCards, openModal, closeModal, getModalContext,
    popularSeletorLojas, ocultarSeletorDeLoja, esconderBotaoTrocarLoja
} from './ui.js';

const storeSelect = document.getElementById('storeSelect');
const btnVoltar = document.getElementById('btn-voltar');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const btnConfirmarCarga = document.getElementById('btn-confirmar-carga');

let currentUser = null;
let masterLojas = {}; // vem do backend, já filtrado conforme o perfil do usuário

// Decide se o usuário logado pode forçar carga numa balança específica
function podeOperar(balancaConfig) {
    if (!currentUser) return false;
    if (currentUser.role === 'gerente') return true;
    return currentUser.setores.includes(balancaConfig.setor);
}

async function carregarLoja(lojaSelecionada) {
    toggleView(true, lojaSelecionada);
    showMessage('<h3>Carregando dados do servidor MGV...</h3>');

    const balancasConfig = masterLojas[lojaSelecionada] || [];
    const result = await fetchStatusBalancas(lojaSelecionada);

    if (!result.success) {
        showMessage(`<h3 style="color:red">${result.message}</h3>`);
        return;
    }

    const arrayBalancasMGV = result.data.detalhesDaBalanca || result.data || [];

    renderCards(balancasConfig, arrayBalancasMGV, lojaSelecionada, podeOperar, (loja, balanca, setor) => {
        openModal(loja, balanca, setor);
    });
}

// Ponto de entrada chamado pelo login.js após autenticação bem-sucedida
export async function initApp(user) {
    currentUser = user;

    const configResult = await fetchConfigLojas();
    if (!configResult.success) {
        showMessage(`<h3 style="color:red">Não foi possível carregar a configuração de lojas.</h3>`);
        return;
    }
    masterLojas = configResult.lojas || {};

    if (user.role === 'supervisor') {
        // Supervisor tem loja fixa: pula direto para o painel dessa loja
        ocultarSeletorDeLoja();
        esconderBotaoTrocarLoja();
        const lojaFixa = user.loja;
        if (lojaFixa) {
            await carregarLoja(lojaFixa);
        } else {
            showMessage('<h3 style="color:red">Seu usuário não tem uma loja configurada. Fale com o gerente.</h3>');
        }
        return;
    }

    // Gerente: mostra seletor com todas as lojas disponíveis
    popularSeletorLojas(Object.keys(masterLojas));
}

// Fluxo: Selecionar uma Loja (apenas gerente vê o seletor)
storeSelect.addEventListener('change', async function () {
    const lojaSelecionada = this.value;
    if (!lojaSelecionada) return;
    await carregarLoja(lojaSelecionada);
});

// Fluxo: Voltar para tela inicial (apenas gerente)
btnVoltar.addEventListener('click', function () {
    storeSelect.value = '';
    toggleView(false);
});

// Fluxo: Cancelar confirmação de carga
btnFecharModal.addEventListener('click', closeModal);

// Fluxo: Confirmar carga (autorização validada no backend via sessão)
btnConfirmarCarga.addEventListener('click', async function () {
    const { loja, balanca } = getModalContext();
    if (!loja || !balanca) return;

    btnConfirmarCarga.disabled = true;
    const result = await enviarCargaBalanca(loja, balanca);
    btnConfirmarCarga.disabled = false;

    alert(result.message);
    if (result.success) {
        closeModal();
    }
});