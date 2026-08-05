import { fetchConfigLojas, fetchStatusBalancas, enviarCargaBalanca } from './api.js';
import {
    toggleView, showMessage, renderCards, openModal, closeModal, getModalContext,
    popularSeletorLojas, ocultarSeletorDeLoja, esconderBotaoTrocarLoja
} from './ui.js';

const btnFecharModal = document.getElementById('btn-fechar-modal');
const btnConfirmarCarga = document.getElementById('btn-confirmar-carga');

let currentUser = null;
let masterLojas = {}; // vem do backend, já filtrado conforme o perfil do usuário

// Decide se o usuário logado pode forçar carga numa balança específica
function podeOperar(balancaConfig) {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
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

    // Agora Supervisor E Gerente têm loja fixa e pulam o menu de seleção
    if (user.role === 'supervisor' || user.role === 'gerente') {
        ocultarSeletorDeLoja();
        esconderBotaoTrocarLoja();
        const lojaFixa = user.loja;
        if (lojaFixa) {
            await carregarLoja(lojaFixa);
        } else {
            showMessage('<h3 style="color:red">Seu usuário não tem uma loja configurada. Fale com a TI.</h3>');
        }
        return;
    }

    // Apenas o 'admin' chega até aqui e vê o menu de todas as lojas
    const lojasDisponiveis = Object.keys(masterLojas);
    
    popularSeletorLojas(lojasDisponiveis, async (lojaSelecionada) => {
        await carregarLoja(lojaSelecionada);
    });

    // Clica automaticamente na primeira loja disponível para o Admin não ver a tela vazia
    if (lojasDisponiveis.length > 0) {
        const primeiroBotao = document.querySelector('.btn-store-nav');
        if (primeiroBotao) primeiroBotao.click();
    }
}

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