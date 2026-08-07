import { fetchConfigLojas, fetchStatusBalancas, enviarCargaBalanca, verificarConexao, consultarItem } from './api.js';
import {
    toggleView, showMessage, renderCards, popularSeletorLojas, ocultarSeletorDeLoja, esconderBotaoTrocarLoja,
    mostrarResultadoConexao, mostrarCardOpcoesEnvio, mostrarResultadoEnvio, marcarBalancaVerificada, mostrarCardItem,
    mostrarMensagemCard
} from './ui.js';

const btnConsultarProdutosToggle = document.getElementById('btn-consultar-produtos-toggle');
const productSearch = document.getElementById('product-search');
const inputCodProduto = document.getElementById('input-cod-produto');
const btnConsultarProduto = document.getElementById('btn-consultar-produto');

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
        mostrarMensagemCard('Erro de Conexão', result.message);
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
        mostrarMensagemCard('Erro de Configuração', 'Não foi possível carregar a configuração de lojas.');
        return;
    }

    masterLojas = configResult.lojas || {};

    configurarHeaderUsuario(user);

    if (user.role === 'supervisor' || user.role === 'gerente') {
        ocultarSeletorDeLoja();
        esconderBotaoTrocarLoja();
        const lojaFixa = user.loja;
        if (lojaFixa) {
            await carregarLoja(lojaFixa);
        } else {
            mostrarMensagemCard('Acesso Restrito', 'Seu usuário não tem uma loja configurada. Fale com a TI.');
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

// ==========================================
// CONSULTA DE PRODUTOS
// ==========================================
// Determina a loja usada na consulta (loja do usuário ou loja atual selecionada)
function lojaParaConsulta() {
    if (currentUser.role === 'admin' && lojaAtual) return lojaAtual;
    if (currentUser.loja) return currentUser.loja;
    return lojaAtual;
}

// Configura a visibilidade do header conforme o perfil do usuário
function configurarHeaderUsuario(user) {
    if (user.role === 'admin') {
        // Admin: mostra o botão "Consultar Produtos" e esconde a busca direta
        btnConsultarProdutosToggle.style.display = 'inline-flex';
        productSearch.style.display = 'none';
    } else {
        // Não-admin: esconde o botão "Consultar Produtos" e mostra a busca diretamente
        btnConsultarProdutosToggle.style.display = 'none';
        productSearch.style.display = 'flex';
    }
}

// Alterna a visibilidade do campo de busca de produto (apenas para admin)
btnConsultarProdutosToggle.addEventListener('click', () => {
    const visivel = productSearch.style.display === 'flex';
    productSearch.style.display = visivel ? 'none' : 'flex';
    if (!visivel) {
        inputCodProduto.focus();
    }
});

// Executa a consulta de produto
async function executarConsultaProduto() {
    const codItem = inputCodProduto.value.trim();
    if (!codItem) {
        alert('Digite o código do produto.');
        return;
    }

    const loja = lojaParaConsulta();
    if (!loja) {
        mostrarMensagemCard('Acesso Restrito', 'Selecione uma loja antes de consultar produtos.');
        return;
    }

    showMessage('<h3>Consultando produto...</h3>');
    const result = await consultarItem(loja, codItem);

    if (!result.success) {
        mostrarResultadoEnvio(result, codItem, async () => {
            await carregarLoja(lojaAtual);
        });
        return;
    }

    mostrarCardItem(result.item, async () => {
        await carregarLoja(lojaAtual);
    });
}

btnConsultarProduto.addEventListener('click', executarConsultaProduto);

// Permite buscar apertando Enter no campo
inputCodProduto.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        executarConsultaProduto();
    }
});
