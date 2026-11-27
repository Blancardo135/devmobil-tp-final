import Tweens from "./Tweens.js";
import AutomatonWithPathfinding from "./AutomatonWithPathfinding.js";
import Circle from "./Circle.js";
import Vector2D from "./Vector2D.js";
import { onPointerDown } from "../lib/pointer.js";
import { config } from "../config.js";

export default class Stage {
    constructor(canvas) {
        this.canvas = canvas;
        const size = config.cellSize;
        const { colorLife, colorDead, birthSetRules, survivalSetRules} = config.automaton;
        this.automaton = new AutomatonWithPathfinding({
            rows: Math.floor(canvas.height / size),
            cols: Math.floor(canvas.width / size),
            size,
            colorLife,
            colorDead,
            birthSetRules,
            survivalSetRules,
        });

        //this.circleColor = config.circle.color;
        this.tweens = new Tweens();
        this.generateNewMap();
        onPointerDown(canvas, (position) => this.selectDestination(position));


    }

    //axe de personnalisation avec mon bouton
    generateNewMap(){
        this.tweens.deleteAll();
        this.moveTween = null;
        this.destination = null;
        this.unreachable = false;

        const { density, iterations } = config.automaton;
        let startingCell;
            do {
            this.automaton.generate(density, iterations);
            startingCell = this.automaton.getRandomFreeCell();
        } while (!startingCell);

        this.circle = new Circle({
            position: this.automaton.cellToPosition(startingCell),
            radius: this.automaton.size * config.circle.radiusRatio,
            color: config.circle.color,
            velocity: new Vector2D(),
        });

        this.circle.cell = startingCell;
    }

    update(dt) {
        this.tweens.update(dt);
    }

    //je choisis ma desti
    selectDestination(position){
        if(this.moveTween) return;

        const cell = this.automaton.positionToCell(position);
        if(!this.automaton.isWalkable(cell.row, cell.col)) return;
        
        this.destination = cell;
        this.automaton.flowFieldTo(cell.row, cell.col);

        const {row, col} = this.circle.cell;

        const arrived = row === cell.row && col === cell.col;

        this.unreachable = !arrived && this.automaton.nextCell(this.circle.cell) === false;

        this.moveAlongFlow();

    }

    moveAlongFlow(){
        const next = this.automaton.nextCell(this.circle.cell);
        
        if(!next){
            this.moveTween = null;
            return;
        }

        const start = this.circle.position.clone();
        const end = this.automaton.cellToPosition(next);

        this.moveTween = this.tweens.create({
            dur: start.distanceTo(end) / config.circle.speed,
            animate: (progress) => {
                this.circle.position = start.clone().lerp(end, progress);
            },
            onComplete: () => {
                this.circle.cell = next;
                this.moveAlongFlow();
            },
        });
    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.automaton.draw(ctx);

        if(this.destination){
            const size = this.automaton.size;
            ctx.fillStyle = this.unreachable ? config.destination.colorUnreachable : config.destination.colorReachable;
            ctx.fillRect(this.destination.col*size + 1, this.destination.row * size+1, size, size);
        }

        this.circle.draw(ctx);
    }
}
