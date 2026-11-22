import Automaton from "./Automaton.js";
import AutomatonWithPathfinding from "./AutomatonWithPathfinding.js";
import Circle from "./Circle.js";
import Vector2D from "./Vector2D.js";
import { onPointerDown } from "../lib/pointer.js";

export default class Stage {
    constructor(canvas) {
        this.canvas = canvas;
        const size = 10;
        //accès aux méthodes flow etc.
        this.automaton = new AutomatonWithPathfinding({
            rows: Math.floor(canvas.height / size),
            cols: Math.floor(canvas.width / size),
            size,
            colorLife: "hsl(140, 78%, 41%)",
            colorDead: "hsl(0, 100%, 48%)",
            birthSetRules: new Set([6, 7, 8]),
            survivalSetRules: new Set([3, 4, 5, 6, 7, 8])
        });

        //regen du terrain tant que y a pas de case libre
        let startingCell;
        do {
            this.automaton.generate(0.55, 8);
            startingCell = this.automaton.getRandomFreeCell();
        } while (!startingCell);

        this.circle = new Circle({
            position: this.automaton.cellToPosition(startingCell),
            radius: size*0.4,
            color: "hsl(220, 90%, 55%)",
            velocity: new Vector2D(),
        });

        this.circle.cell = startingCell;
        //destination que je choisis au clic
        this.destination = null;
        this.unreachable = false;

        onPointerDown(canvas, (position) => this.selectDestination(position));

    }

    update(dt) {
        // le terrain ne bouge plus ; c'est ici qu'on animera le cercle
    }

    //je choisis ma desti
    selectDestination(position){
        const cell = this.automaton.positionToCell(position);

        if(!this.automaton.isWalkable(cell.row, cell.col)) return;
        
        this.destination = cell;
        this.automaton.flowFieldTo(cell.row, cell.col);

        const {row, col} = this.circle.cell;

        const arrived = row === cell.row && col === cell.col;

        this.unreachable = !arrived && this.automaton.flowMap[row][col] === false;

    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.automaton.draw(ctx);

        if(this.destination){
            const size = this.automaton.size;
            ctx.fillStyle = this.unreachable ? "hsl(0, 0%, 20%)" : "hsl(50, 100%, 50%)";
            ctx.fillRect(this.destination.col*size + 1, this.destination.row * size+1, size, size);
        }

        this.circle.draw(ctx);
    }
}
