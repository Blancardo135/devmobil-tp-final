import Automaton from "./Automaton.js";

export default class Stage {
    constructor(canvas) {
        this.canvas = canvas;
        const size = 10;
        this.automaton = new Automaton({
            rows: Math.floor(canvas.height / size),
            cols: Math.floor(canvas.width / size),
            size,
            colorLife: "hsl(140, 78%, 41%)",
            colorDead: "hsl(0, 100%, 48%)",
            birthSetRules: new Set([6, 7, 8]),
            survivalSetRules: new Set([3, 4, 5, 6, 7, 8])
        });
        this.automaton.randomize(0.55);
        // Terrain calculé une seule fois : 8 générations, puis il reste fixe
        for (let i = 0; i < 8; i++) {
            this.automaton.bsAlgorithm();
        }
    }

    update(dt) {
        // le terrain ne bouge plus ; c'est ici qu'on animera le cercle
    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.automaton.draw(ctx);
    }
}
