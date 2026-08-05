// Busca os status atualizados de uma loja
export async function fetchStatusBalancas(loja) {
    try {
        const response = await fetch(`/api/balancas/${loja}`);
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro de conexão com o servidor local.' };
    }
}

// Dispara a solicitação de carga para uma balança
export async function enviarCargaBalanca(loja, balanca, pin) {
    try {
        const response = await fetch('/api/carga', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ loja, balanca, pin })
        });
        return await response.json();
    } catch (error) {
        return { success: false, message: 'Erro ao comunicar com o servidor.' };
    }
}