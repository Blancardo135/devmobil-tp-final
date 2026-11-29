export const config = {
    cellSize: 50,
    automaton: {
        colorLife: "hsl(65, 78%, 56%)",
        colorDead: "hsl(315, 8%, 21%)",
        strokeColor : "hsl(0, 0%, 15%)",
        birthSetRules: new Set([6, 7, 8]),
        survivalSetRules: new Set([3, 4, 5, 6, 7, 8]),
        density: 0.55,
        iterations: 8,
    },
    circle: {
        radiusRatio: 0.4,
        color: "hsl(220, 90%, 55%)",
        speed: 0.2
    },
    destination: {
        colorReachable: "hsl(128, 84%, 47%)",
        colorUnreachable: "hsl(0, 85%, 47%)",
        // moveDuration: 1000,
    },
}; 