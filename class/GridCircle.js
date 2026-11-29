import Circle from "./Circle.js";

export default class GridCircle extends Circle{
    constructor(options = {}){
        super(options);
        //cela me permet de respecter l'encapsulation et de ne
        //pas avoir une variable cell inexsitante sur circle.
        this.cell = options.cell;
    }
}