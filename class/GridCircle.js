import Circle from "./Circle.js";

export default class GridCircle extends Circle{
    constructor(options = {}){
        super(options);
        //cela me permet de respecter l'encapsulation et de ne
        //pas avoir une variable cell inexsitante sur circle depuis stage.
        this.cell = options.cell;
        this.speed = options.speed;
        this.moveTween = null;
    }

    isMoving(){
        return this.moveTween !== null;
    }

    //j'anime le cercle mais ne connais pas le pathfinding, mon stage s'en sert
    moveTo(cell, end, tweens, onArrive){
        const start = this.position.clone();
        this.moveTween = tweens.create({
            dur: start.distanceTo(end) / this.speed,
            animate: (progress) => {
                this.position = start.clone().lerp(end, progress);
            },
            onComplete: () =>{
                this.moveTween = null;
                this.cell = cell;
                onArrive();
            },
        });
    }
}