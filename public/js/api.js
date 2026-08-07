// Dispara sempre que uma chamada retorna 401 (sessão expirada/ausente)
function notificarSessaoExpirada() {
    window.dispatchEvent(new CustomEvent('session-expired'));
}

async function apiFetch(url, options = {}) {
    const response = await fetch(url, { ...options, credentials: 'same-origin' });
    if (response.status === 401) {
        notificarSessaoExpirada();
    }
    return response;
}

// --- Autenticação ---
export async function login(nome, pin) {
    try {
        const response = await apiFetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, pin })
        });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro de conexão com o servidor.' };
    }
}

export async function logout() {
    try {
        const response = await apiFetch('/api/logout', { method: 'POST' });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao encerrar sessão.' };
    }
}

export async function getSession() {
    try {
        const response = await apiFetch('/api/session');
        if (!response.ok) return { success: false };
        return await response.json();
    } catch (error) {
        return { success: false };
    }
}

// --- Configuração de lojas/setores (filtrada pelo backend conforme o perfil) ---
export async function fetchConfigLojas() {
    try {
        const response = await apiFetch('/api/config/lojas');
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao carregar configuração de lojas.' };
    }
}

// --- Status das balanças ---
export async function fetchStatusBalancas(loja) {
    try {
        const response = await apiFetch(`/api/balancas/${loja}`);
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro de conexão com o servidor local.' };
    }
}

// --- Forçar carga (autorização feita via sessão no backend, sem PIN aqui) ---
export async function enviarCargaBalanca(loja, balanca, opcoes = '031') {
    try {
        const response = await apiFetch('/api/carga', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ loja, balanca, opcoes })
        });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao comunicar com o servidor.' };
    }
}

// --- Verificar conexão (ping no IP da balança) ---
export async function verificarConexao(ip, loja, balanca) {
    try {
        const response = await apiFetch('/api/ping', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ip, loja, balanca })
        });
        return await response.json();
    } catch (error) {
        return { success: false, conectado: false, message: 'Erro ao comunicar com o servidor.' };
    }
}

// --- Consultar item/produto ---
export async function consultarItem(loja, codItem) {
    try {
        const response = await apiFetch(`/api/consulta-item/${loja}/${codItem}`);
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao comunicar com o servidor.' };
    }
}

// --- Gerenciamento de usuários (admin) ---
export async function fetchUsuarios() {
    try {
        const response = await apiFetch('/api/usuarios');
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao listar usuários.' };
    }
}

export async function criarUsuario(nome, pin, role, loja, setores) {
    try {
        const response = await apiFetch('/api/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, pin, role, loja, setores })
        });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao comunicar com o servidor.' };
    }
}

export async function atualizarUsuario(id, nome, pin, role, loja, setores) {
    try {
        const response = await apiFetch(`/api/usuarios/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, pin, role, loja, setores })
        });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao comunicar com o servidor.' };
    }
}

export async function excluirUsuario(id) {
    try {
        const response = await apiFetch(`/api/usuarios/${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao comunicar com o servidor.' };
    }
}
