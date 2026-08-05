// Configuração das balanças de todas as lojas
export const masterLojas = {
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

// Retorna o ícone com base no setor
export function getIconeSetor(setor) {
    const s = setor.toLowerCase();
    if (s.includes("açougue")) return "🥩";
    if (s.includes("frios")) return "🧀";
    if (s.includes("rotisseria")) return "🍗";
    if (s.includes("hortifruti")) return "🥬";
    return "⚖️";
}