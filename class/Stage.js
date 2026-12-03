import Tweens from "./Tweens.js";
import AutomatonWithPathfinding from "./AutomatonWithPathfinding.js";
import GridCircle from "./GridCircle.js";
import Vector2D from "./Vector2D.js";
import { config } from "../config.js";

export default class Stage {
    constructor(canvas) {
        this.canvas = canvas;
        const size = config.cellSize;
        const { colorLife, colorDead, strokeColor, birthSetRules, survivalSetRules } = config.automaton;
        this.automaton = new AutomatonWithPathfinding({
            rows: Math.floor(canvas.height / size),
            cols: Math.floor(canvas.width / size),
            size,
            colorLife,
            colorDead,
            strokeColor,
            birthSetRules,
            survivalSetRules,
        });
        
        this.tweens = new Tweens();
        this.generateNewGame();


    }

    //axe de personnalisation avec mon bouton
    generateNewGame(){
        this.tweens.deleteAll();
        this.destination = null;
        this.unreachable = false;

        const { density, iterations } = config.automaton;
        let startingCell;
            do {
            this.automaton.generate(density, iterations);
            startingCell = this.automaton.getRandomFreeCell();
        } while (!startingCell);

        this.circle = new GridCircle({
            cell: startingCell,
            position: this.automaton.cellToPosition(startingCell),
            radius: this.automaton.size * config.circle.radiusRatio,
            color: config.circle.color,
            speed: config.circle.speed,
            velocity: new Vector2D(),
        });
    }

    update(dt) {
        this.tweens.update(dt);
    }

    //je choisis ma desti
    selectDestination(position){
        if(this.circle.isMoving())return;

        const cell = this.automaton.positionToCell(position);
        if(!this.automaton.isWalkable(cell.row, cell.col)) return;
        if (this.automaton.isSameCell(cell, this.circle.cell)) return;
        
        this.destination = cell;
        this.automaton.flowFieldTo(cell.row, cell.col);

        this.unreachable = !this.automaton.canReach(this.circle.cell);

        this.moveAlongFlow();

    }

    moveAlongFlow(){
        const next = this.automaton.nextCell(this.circle.cell);
        if(!next) return;

        this.circle.moveTo(next, this.automaton.cellToPosition(next), this.tweens,
            () => this.moveAlongFlow());

        
    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.automaton.draw(ctx);

        if (this.destination) {
             const color = this.unreachable ? config.destination.colorUnreachable : config.destination.colorReachable;
            this.automaton.drawCell(ctx, this.destination, color);
        }

        this.circle.draw(ctx);
    }
}
