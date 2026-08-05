const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// ==========================================
// CONFIGURAÇÃO DO SERVIDOR MGV7
// ==========================================
const MGV_API_URL = 'http://192.168.2.28:9450/MGV7_WCF/REST'; // Porta 9450 adicionada!
const PALAVRA_CHAVE = 'webintegra'; // Nova palavra-chave

// Credenciais de Autenticação Básica
const MGV_USER = 'WEBINTEGRA';
const MGV_PASS = 'WEBINTEGRA';

// Gera o token Basic Auth uma única vez
const tokenBase64 = Buffer.from(`${MGV_USER}:${MGV_PASS}`).toString('base64');
const authHeaders = {
    'Authorization': `Basic ${tokenBase64}`,
    'Content-Type': 'application/json'
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Banco SQLite para Senhas (PINs)
const db = new sqlite3.Database('./data/database.sqlite');
db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY, nome TEXT, pin TEXT)");
    db.run("INSERT OR IGNORE INTO usuarios (id, nome, pin) VALUES (1, 'Gerente/Fiscal', '1234')");
});

// ==========================================
// ROTA 1: CONSULTAR STATUS DAS BALANÇAS
// ==========================================
app.get('/api/balancas/:loja', async (req, res) => {
    const loja = req.params.loja;
    
    try {
        const url = `${MGV_API_URL}/ExportaDetalhesBalancas?palavraChave=${PALAVRA_CHAVE}&loja=${loja}`;
        console.log(`[INFO] Consultando MGV: ${url}`);
        
        const response = await fetch(url, { method: 'GET', headers: authHeaders });
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error(`[ERRO] Falha na consulta: ${error.message}`);
        res.status(500).json({ success: false, message: `Erro de conexão com o MGV7: ${error.message}` });
    }
});

// ==========================================
// ROTA 2: AUTORIZAR E ENVIAR CARGA
// ==========================================
app.post('/api/carga', (req, res) => {
    const { loja, balanca, pin } = req.body;

    // 1. Verifica o PIN no Banco Local
    db.get("SELECT nome FROM usuarios WHERE pin = ?", [pin], async (err, row) => {
        if (err || !row) {
            console.log(`[AVISO] Tentativa de carga negada. PIN inválido.`);
            return res.status(401).json({ success: false, message: 'PIN Inválido ou não autorizado.' });
        }

        // 2. PIN Correto! Dispara a carga para o MGV
        try {
            // Formata a balança para ter sempre 2 dígitos (ex: "1" vira "01")
            const balancaFormatada = String(balanca).padStart(2, '0');
            
            const urlCarga = `${MGV_API_URL}/SolicitaCargaNaBalancaEX?palavraChave=${PALAVRA_CHAVE}&loja=${loja}&balancas=${balancaFormatada}&opcoes=031`;
            console.log(`[INFO] Enviando Carga (${row.nome}): ${urlCarga}`);
            
            const response = await fetch(urlCarga, { method: 'GET', headers: authHeaders });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            res.json({ success: true, message: `Carga autorizada por ${row.nome} e enviada com sucesso!` });
        } catch (error) {
            console.error(`[ERRO] Falha ao enviar carga: ${error.message}`);
            res.status(500).json({ success: false, message: `Falha ao enviar comando ao MGV: ${error.message}` });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});