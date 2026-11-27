import Vector2D from "./Vector2D.js";
import Matrix2D from "./Matrix2D.js";

export default class Automaton {
    constructor({
        rows = 20,
        cols = 20,
        size = 80,
        colorLife = "hsl(140, 78%, 41%)",
        colorDead = "hsl(0, 100%, 48%)",
        birthSetRules = new Set([3]),
        survivalSetRules = new Set([2, 3])
    } = {}) {
        this.rows = rows;
        this.cols = cols;
        this.size = size;
        this.colorLife = colorLife;
        this.colorDead = colorDead;
        this.grid = new Matrix2D(rows, cols);
        this.birthSetRules = birthSetRules;
        this.survivalSetRules = survivalSetRules;
    }

    initialize() {
        this.grid.forEach((row, col) => this.set(row, col, 0));
    }

    get(row, col) {
        return this.grid.get(row, col);
    }

    set(row, col, val) {
        this.grid.set(row, col, val);
    }

    isAlive(row, col) {
        return this.get(row, col) === 1;
    }

    isDead(row, col) {
        return this.get(row, col) === 0;
    }

    randomize(prob) {
        this.grid.forEach((row, col) => this.set(row, col, Math.random() < prob ? 1 : 0));
    }

    draw(ctx) {
        this.grid.forEach((row, col) => {
            //size = taille d'une case en px. Multiplication psq col et row ne sont pas en px
            const xPosition = col * this.size;
            const yPosition = row * this.size;

            ctx.fillStyle = this.isAlive(row, col) ? this.colorLife : this.colorDead;
            ctx.fillRect(xPosition + 1, yPosition + 1, this.size, this.size);

            //contour de la case
            ctx.strokeStyle = "hsl(0, 0%, 15%)";
            ctx.lineWidth = 1;
            ctx.strokeRect(xPosition + 1.5, yPosition + 1.5, this.size - 1, this.size - 1);
        });
    }
    

    // nombre de voisins vivants (j'ignore ce qzui est hors grille)
    countNeighbors(row, col) {
        /*parcours le tab et lis les pairs et le get dans count
        me permet de voir si la case vaut 1.*/
        return this.grid.count(this.grid.getNeighborhoodIndexes(row, col), 1);
    }

    bsAlgorithm() {
        const list = [];
        this.grid.forEach((row, col) => {
            const result = this.countNeighbors(row, col);
            if (this.isAlive(row, col) && !this.survivalSetRules.has(result)) {
                list.push([row, col]);
            } else if (this.isDead(row, col) && this.birthSetRules.has(result)) {
                list.push([row, col]);
            }
        });
        for (const [row, col] of list) {
            this.changeState(row, col);
        }
    }

    changeState(row, col) {
        this.set(row, col, this.isAlive(row, col) ? 0 : 1);
    }

    //Ensemble de fonctions pour la position initiale du cercle

    cellToPosition({row, col}){
        return new Vector2D({
            x: col * this.size + this.size/2,
            y: row * this.size + this.size/2,
        });
    }

    positionToCell(position){
        return{
            row: Math.floor(position.y / this.size),
            col: Math.floor(position.x / this.size)
        };
    }

    getFreeCells(){
        const cells = [];
        this.grid.forEach((row, col)=>{
            if(this.isAlive(row,col)) cells.push({row,col});
        });
        return cells;
    }

    generate(prob, steps) {
        this.randomize(prob);
        for (let i = 0; i < steps; i++) this.bsAlgorithm();
    }

    getRandomFreeCell() {
        const cells = this.getFreeCells();
        return cells[Math.floor(Math.random() * cells.length)];
    }

}
