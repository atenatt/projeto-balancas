import { fetchConfigLojas, fetchStatusBalancas, enviarCargaBalanca, verificarConexao } from './api.js';
import {
    toggleView, showMessage, renderCards, popularSeletorLojas, ocultarSeletorDeLoja, esconderBotaoTrocarLoja,
    mostrarResultadoConexao, mostrarCardOpcoesEnvio, mostrarResultadoEnvio, marcarBalancaVerificada
} from './ui.js';

let currentUser = null;
let masterLojas = {};
let lojaAtual = null;

// Confirma o envio de carga com as opções escolhidas
async function confirmarEnvio(loja, balanca, setor, opcoes) {
    if (!loja || !balanca || !opcoes) return;

    const result = await enviarCargaBalanca(loja, balanca, opcoes);
    mostrarResultadoEnvio(result, balanca, async () => {
        // Volta para a tela de cards da loja
        await carregarLoja(lojaAtual);
    });
}

async function carregarLoja(lojaSelecionada) {
    lojaAtual = lojaSelecionada;
    toggleView(true, lojaSelecionada);
    showMessage('<h3>Carregando dados do servidor MGV...</h3>');

    const balancasConfig = masterLojas[lojaSelecionada] || [];
    const result = await fetchStatusBalancas(lojaSelecionada);

    if (!result.success) {
        showMessage(`<h3 style="color:red">${result.message}</h3>`);
        return;
    }

    const arrayBalancasMGV = result.data.detalhesDaBalanca || result.data || [];

    renderCards(balancasConfig, arrayBalancasMGV, lojaSelecionada, async (ip, loja, balanca, setor) => {
        // Regra obrigatória: só permite enviar carga após verificar a conexão com sucesso
        const resultado = await verificarConexao(ip, loja, balanca);
        if (resultado.conectado) {
            marcarBalancaVerificada(loja, balanca);
        }
        mostrarResultadoConexao(resultado, balanca, setor, (balancaId, setorId) => {
            mostrarCardOpcoesEnvio(lojaAtual, balancaId, setorId, (l, b, s, opcoes, isCancel) => {
                if (isCancel) {
                    carregarLoja(lojaAtual);
                    return;
                }
                confirmarEnvio(l, b, s, opcoes);
            });
        });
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

    const lojasDisponiveis = Object.keys(masterLojas);

    popularSeletorLojas(lojasDisponiveis, async (lojaSelecionada) => {
        await carregarLoja(lojaSelecionada);
    });

    if (lojasDisponiveis.length > 0) {
        const primeiroBotao = document.querySelector('.btn-store-nav');
        if (primeiroBotao) primeiroBotao.click();
    }
}