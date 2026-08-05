import { login, logout, getSession } from './api.js';
import { showLoginScreen, showAppScreen, setLoginLoading } from './ui.js';
import { initApp } from './app.js';

const loginForm = document.getElementById('login-form');
const inputNome = document.getElementById('input-nome');
const inputPin = document.getElementById('input-login-pin');
const btnLogout = document.getElementById('btn-logout');

async function iniciarApp(user) {
    showAppScreen(user);
    await initApp(user);
}

// Ao carregar a página, verifica se já existe uma sessão válida (evita pedir login de novo
// enquanto o usuário ainda estiver dentro da janela de 30 min de inatividade)
async function verificarSessaoInicial() {
    const result = await getSession();
    if (result.success) {
        await iniciarApp(result.user);
    } else {
        showLoginScreen();
    }
}

loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    setLoginLoading(true);

    const nome = inputNome.value.trim();
    const pin = inputPin.value.trim();
    const result = await login(nome, pin);

    if (!result.success) {
        showLoginScreen(result.message || 'Não foi possível entrar.');
        return;
    }

    await iniciarApp(result.user);
});

btnLogout.addEventListener('click', async function () {
    await logout();
    showLoginScreen();
});

// Disparado pelo api.js sempre que uma chamada retorna 401
window.addEventListener('session-expired', () => {
    showLoginScreen('Sua sessão expirou por inatividade. Faça login novamente.');
});

verificarSessaoInicial();