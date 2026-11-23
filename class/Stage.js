import Tweens from "./Tweens.js";
import AutomatonWithPathfinding from "./AutomatonWithPathfinding.js";
import Circle from "./Circle.js";
import Vector2D from "./Vector2D.js";
import { onPointerDown } from "../lib/pointer.js";
import { config } from "../lib/config.js";

export default class Stage {
    constructor(canvas) {
        this.canvas = canvas;
        const size = config.cellSize;
        const { colorLife, colorDead, birthSetRules, survivalSetRules, density, iterations } = config.automaton;
        //accès aux méthodes flow etc.
        this.automaton = new AutomatonWithPathfinding({
            rows: Math.floor(canvas.height / size),
            cols: Math.floor(canvas.width / size),
            size,
            colorLife,
            colorDead,
            birthSetRules,
            survivalSetRules,
        });

        //regen du terrain tant que y a pas de case libre
        let startingCell;
        do {
            this.automaton.generate(density, iterations);
            startingCell = this.automaton.getRandomFreeCell();
        } while (!startingCell);

        this.circle = new Circle({
            position: this.automaton.cellToPosition(startingCell),
            radius: size * config.circle.radiusRatio,
            color: config.circle.color,
            velocity: new Vector2D(),
        });

        this.circle.cell = startingCell;
        //destination que je choisis au clic
        this.destination = null;
        this.unreachable = false;

        this.tweens = new Tweens();
        onPointerDown(canvas, (position) => this.selectDestination(position));


    }

    update(dt) {
        this.tweens.update(dt);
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

        this.moveCircleTo(this.automaton.cellToPosition(cell), config.destination.moveDuration);

    }

    //end = point d'arrivée en px
    //duration = temps du trajet en ms
    moveCircleTo(end, duration, onComplete){
        //mémo du point de départ - clone pr garder point de départ
        const start = this.circle.position.clone();

        this.moveTween = this.tweens.create({
            from: 0,
            to: 1,
            duration: duration,
            ease: 'linear',
            animate: (progress) =>{
                this.circle.position = start.clone().lerp(end, progress)
            },
            onComplete,
        });
    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.automaton.draw(ctx);

        if(this.destination){
            const size = this.automaton.size;
            ctx.fillStyle = this.unreachable
                ? config.destination.colorUnreachable
                : config.destination.colorReachable;
            ctx.fillRect(this.destination.col*size + 1, this.destination.row * size+1, size, size);
        }

        this.circle.draw(ctx);
    }
}
