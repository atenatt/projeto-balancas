const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3001;

// ==========================================
// CONFIGURAÇÃO DO SERVIDOR MGV7
// ==========================================
const MGV_API_URL = 'http://192.168.2.28:9450/MGV7_WCF/REST';
const PALAVRA_CHAVE = 'webintegra';

const MGV_USER = 'WEBINTEGRA';
const MGV_PASS = 'WEBINTEGRA';

const tokenBase64 = Buffer.from(`${MGV_USER}:${MGV_PASS}`).toString('base64');
const authHeaders = {
    'Authorization': `Basic ${tokenBase64}`,
    'Content-Type': 'application/json'
};

// ==========================================
// MAPA DE LOJAS / BALANÇAS / SETORES
// (fonte única de verdade — o frontend busca isso via /api/config/lojas)
// ==========================================
const MGV_LOJAS = {
    "1": [
        { id: 1, setor: "Açougue" }, { id: 2, setor: "Açougue" }, { id: 3, setor: "Frios" },
        { id: 4, setor: "Frios" }, { id: 5, setor: "Rotisseria" }, { id: 6, setor: "Rotisseria" },
        { id: 7, setor: "Hortifruti" }, { id: 8, setor: "Hortifruti" }, { id: 9, setor: "Frios" }
    ],
    "4": [
        { id: 1, setor: "Açougue" }, { id: 2, setor: "Açougue" }, { id: 3, setor: "Açougue" }, { id: 4, setor: "Açougue" },
        { id: 5, setor: "Frios" }, { id: 6, setor: "Frios" }, { id: 7, setor: "Frios" }, { id: 8, setor: "Frios" }, { id: 9, setor: "Frios" },
        { id: 10, setor: "Rotisseria" }, { id: 11, setor: "Rotisseria" }, { id: 12, setor: "Rotisseria" },
        { id: 13, setor: "Hortifruti" }, { id: 14, setor: "Hortifruti" }, { id: 15, setor: "Hortifruti" }, { id: 16, setor: "Hortifruti" }
    ],
    "5": [
        { id: 1, setor: "Rotisseria" }, { id: 2, setor: "Frios" }, { id: 3, setor: "Açougue" }, { id: 4, setor: "Açougue" }, { id: 5, setor: "Açougue" },
        { id: 6, setor: "Rotisseria" }, { id: 7, setor: "Hortifruti" }, { id: 8, setor: "Rotisseria" }, { id: 9, setor: "Hortifruti" }, { id: 10, setor: "Hortifruti" }
    ],
    "6": [
        { id: 1, setor: "Açougue" }, { id: 2, setor: "Açougue" }, { id: 3, setor: "Açougue" }, { id: 4, setor: "Açougue" },
        { id: 5, setor: "Frios" }, { id: 6, setor: "Frios" }, { id: 7, setor: "Frios" }, { id: 8, setor: "Frios" },
        { id: 9, setor: "Rotisseria" }, { id: 10, setor: "Rotisseria" }, { id: 11, setor: "Rotisseria" }, { id: 12, setor: "Rotisseria" },
        { id: 13, setor: "Hortifruti" }, { id: 14, setor: "Hortifruti" }, { id: 15, setor: "Hortifruti" }, { id: 16, setor: "Rotisseria" }
    ],
    "7": [
        { id: 1, setor: "Açougue" }, { id: 2, setor: "Açougue" }, { id: 3, setor: "Frios" }, { id: 4, setor: "Hortifruti" }, { id: 5, setor: "Açougue" },
        { id: 6, setor: "Frios" }, { id: 7, setor: "Frios" }, { id: 8, setor: "Frios" }, { id: 9, setor: "Açougue" }, { id: 10, setor: "Rotisseria" },
        { id: 11, setor: "Hortifruti" }, { id: 12, setor: "Rotisseria" }, { id: 13, setor: "Rotisseria" }, { id: 14, setor: "Rotisseria" },
        { id: 15, setor: "Hortifruti" }, { id: 16, setor: "Rotisseria" }, { id: 17, setor: "Hortifruti" }, { id: 18, setor: "Hortifruti" },
        { id: 19, setor: "Açougue" }, { id: 20, setor: "Rotisseria" }
    ],
    "8": [
        { id: 1, setor: "Frios" }, { id: 2, setor: "Açougue" }, { id: 3, setor: "Frios" }, { id: 4, setor: "Hortifruti" }, { id: 5, setor: "Frios" }, { id: 6, setor: "Açougue" }
    ],
    "9": [
        { id: 1, setor: "Açougue" }, { id: 2, setor: "Açougue" }, { id: 3, setor: "Hortifruti" }, { id: 4, setor: "Rotisseria" }, { id: 5, setor: "Açougue" },
        { id: 6, setor: "Frios" }, { id: 7, setor: "Frios" }, { id: 8, setor: "Açougue" }, { id: 9, setor: "Hortifruti" }, { id: 10, setor: "Rotisseria" }
    ]
};

// ==========================================
// USUÁRIOS "SEED" — edite esta lista para cadastrar/alterar acessos.
// Rode o servidor de novo após editar: usuários novos (por nome) são
// inseridos automaticamente; usuários já existentes no banco NÃO são
// sobrescritos (assim um PIN trocado pelo próprio usuário não é perdido).
// role: 'gerente' (acessa tudo) ou 'supervisor' (loja + setores específicos)
// ==========================================
const SEED_USERS = [
    { nome: 'Gerente', pin: '1234', role: 'gerente', loja: 5, setores: null },
    { nome: 'Marcos', pin: '4321', role: 'supervisor', loja: 4, setores: ['Frios'] },
    { nome: 'Ana', pin: '4321', role: 'gerente', loja: 7, setores: null },
    // Exemplo de supervisor com mais de um setor na mesma loja:
    // { nome: 'Ana', pin: '5555', role: 'supervisor', loja: 7, setores: ['Açougue', 'Hortifruti'] },
];

const SESSION_MAX_AGE_MS = 30 * 60 * 1000; // 30 minutos de inatividade

app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || 'mgv7-troque-este-segredo-em-producao',
    resave: false,
    saveUninitialized: false,
    rolling: true, // renova o prazo a cada requisição = expira só por INATIVIDADE
    cookie: {
        maxAge: SESSION_MAX_AGE_MS,
        httpOnly: true,
        sameSite: 'lax'
    }
}));
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// BANCO SQLITE
// ==========================================
const db = new sqlite3.Database('./data/database.sqlite');
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT UNIQUE NOT NULL,
        pin_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        loja TEXT,
        setores TEXT
    )`);

    // Migração: se a tabela existente é da versão antiga (sem pin_hash), recria o schema
    db.all("PRAGMA table_info(usuarios)", (err, columns) => {
        if (err) return console.error('[ERRO] Lendo schema da tabela usuarios:', err.message);

        const temPinHash = columns.some(c => c.name === 'pin_hash');
        if (temPinHash) {
            seedUsuarios();
            return;
        }

        console.log('[INFO] Schema antigo detectado. Migrando tabela "usuarios"...');
        db.serialize(() => {
            db.run("ALTER TABLE usuarios RENAME TO usuarios_old", (renameErr) => {
                if (renameErr) {
                    console.error('[ERRO] Falha ao renomear tabela antiga:', renameErr.message);
                    return;
                }

                db.run(`CREATE TABLE usuarios (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    nome TEXT UNIQUE NOT NULL,
                    pin_hash TEXT NOT NULL,
                    role TEXT NOT NULL,
                    loja TEXT,
                    setores TEXT
                )`);

                // Migra os dados antigos (ex: Gerente/Fiscal, PIN 1234) como gerente
                db.all("SELECT nome, pin FROM usuarios_old", (selErr, rows) => {
                    if (selErr) {
                        console.error('[ERRO] Lendo dados antigos:', selErr.message);
                        db.run("DROP TABLE usuarios_old");
                        seedUsuarios();
                        return;
                    }

                    rows.forEach(row => {
                        const hash = bcrypt.hashSync(String(row.pin), 10);
                        db.run(
                            "INSERT OR IGNORE INTO usuarios (nome, pin_hash, role, loja, setores) VALUES (?, ?, 'gerente', NULL, NULL)",
                            [row.nome, hash],
                            () => console.log(`[INFO] Usuário antigo "${row.nome}" migrado como gerente.`)
                        );
                    });

                    db.run("DROP TABLE usuarios_old", () => {
                        seedUsuarios();
                    });
                });
            });
        });
    });
});

function seedUsuarios() {
    SEED_USERS.forEach(u => {
        db.get("SELECT id FROM usuarios WHERE nome = ?", [u.nome], (err, row) => {
            if (err) return console.error('[ERRO] Verificando usuário seed:', err.message);
            if (row) return; // já existe, não sobrescreve
            const hash = bcrypt.hashSync(u.pin, 10);
            db.run(
                "INSERT INTO usuarios (nome, pin_hash, role, loja, setores) VALUES (?, ?, ?, ?, ?)",
                [u.nome, hash, u.role, u.loja ? String(u.loja) : null, u.setores ? u.setores.join(',') : null],
                (insErr) => {
                    if (insErr) console.error('[ERRO] Criando usuário seed:', insErr.message);
                    else console.log(`[INFO] Usuário "${u.nome}" (${u.role}) criado.`);
                }
            );
        });
    });
}

function userToSession(row) {
    return {
        id: row.id,
        nome: row.nome,
        role: row.role,
        loja: row.loja || null,
        setores: row.setores ? row.setores.split(',') : []
    };
}

// Middleware: exige sessão válida
function requireAuth(req, res, next) {
    if (req.session && req.session.user) return next();
    return res.status(401).json({ success: false, message: 'Sessão expirada ou não autenticada.' });
}

// Confere se o usuário logado pode operar uma balança específica
function podeOperarBalanca(user, loja, balancaId) {
    if (user.role === 'gerente') return true;
    if (user.role !== 'supervisor') return false;
    if (String(user.loja) !== String(loja)) return false;

    const balancasDaLoja = MGV_LOJAS[String(loja)] || [];
    const balanca = balancasDaLoja.find(b => String(b.id) === String(balancaId));
    if (!balanca) return false;

    return user.setores.includes(balanca.setor);
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================
app.post('/api/login', (req, res) => {
    const { nome, pin } = req.body;
    if (!nome || !pin) {
        return res.status(400).json({ success: false, message: 'Informe usuário e PIN.' });
    }

    db.get("SELECT * FROM usuarios WHERE nome = ? COLLATE NOCASE", [nome.trim()], (err, row) => {
        if (err) {
            console.error('[ERRO] Login:', err.message);
            return res.status(500).json({ success: false, message: 'Erro interno ao autenticar.' });
        }
        if (!row || !bcrypt.compareSync(String(pin), row.pin_hash)) {
            return res.status(401).json({ success: false, message: 'Usuário ou PIN inválido.' });
        }

        req.session.user = userToSession(row);
        res.json({ success: true, user: req.session.user });
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ success: true });
    });
});

app.get('/api/session', (req, res) => {
    if (req.session && req.session.user) {
        return res.json({ success: true, user: req.session.user });
    }
    res.status(401).json({ success: false });
});

// ==========================================
// CONFIGURAÇÃO DE LOJAS (filtrada pelo perfil do usuário logado)
// ==========================================
app.get('/api/config/lojas', requireAuth, (req, res) => {
    const user = req.session.user;

    if (user.role === 'gerente') {
        return res.json({ success: true, lojas: MGV_LOJAS });
    }

    // Supervisor só recebe a própria loja
    const lojas = {};
    if (MGV_LOJAS[user.loja]) lojas[user.loja] = MGV_LOJAS[user.loja];
    res.json({ success: true, lojas, setoresPermitidos: user.setores });
});

// ==========================================
// ROTA: CONSULTAR STATUS DAS BALANÇAS
// ==========================================
app.get('/api/balancas/:loja', requireAuth, async (req, res) => {
    const loja = req.params.loja;
    const user = req.session.user;

    if (user.role === 'supervisor' && String(user.loja) !== String(loja)) {
        return res.status(403).json({ success: false, message: 'Você não tem acesso a esta loja.' });
    }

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
// ROTA: ENVIAR CARGA (autorização via sessão, sem PIN novamente)
// ==========================================
app.post('/api/carga', requireAuth, async (req, res) => {
    const { loja, balanca } = req.body;
    const user = req.session.user;

    if (!podeOperarBalanca(user, loja, balanca)) {
        console.log(`[AVISO] ${user.nome} tentou forçar carga sem permissão (loja ${loja}, balança ${balanca}).`);
        return res.status(403).json({ success: false, message: 'Você não tem permissão para operar esta balança.' });
    }

    try {
        const balancaFormatada = String(balanca).padStart(2, '0');
        const urlCarga = `${MGV_API_URL}/SolicitaCargaNaBalancaEX?palavraChave=${PALAVRA_CHAVE}&loja=${loja}&balancas=${balancaFormatada}&opcoes=031`;
        console.log(`[INFO] Enviando Carga (autorizado por ${user.nome}): ${urlCarga}`);

        const response = await fetch(urlCarga, { method: 'GET', headers: authHeaders });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        res.json({ success: true, message: `Carga autorizada por ${user.nome} e enviada com sucesso!` });
    } catch (error) {
        console.error(`[ERRO] Falha ao enviar carga: ${error.message}`);
        res.status(500).json({ success: false, message: `Falha ao enviar comando ao MGV: ${error.message}` });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});