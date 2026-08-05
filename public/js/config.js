// Retorna o ícone com base no setor
export function getIconeSetor(setor) {
    const s = (setor || '').toLowerCase();
    if (s.includes("açougue")) return "🥩";
    if (s.includes("frios")) return "🧀";
    if (s.includes("rotisseria")) return "🍗";
    if (s.includes("hortifruti")) return "🥬";
    return "⚖️";
}