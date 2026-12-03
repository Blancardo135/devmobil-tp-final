import Automaton from "./Automaton.js";
import Matrix2D from "./Matrix2D.js";

export default class AutomatonWithPathfinding extends Automaton {

    isWalkable(row, col) {
        return this.grid.isValidIndex(row, col) && this.isAlive(row, col);
    }

    getFreeCells(){
        const cells = [];
        this.grid.forEach((row, col)=>{
            if(this.isWalkable(row,col)) cells.push({row,col});
        });
        return cells;
    }

    getRandomFreeCell() {
        const cells = this.getFreeCells();
        return cells[Math.floor(Math.random() * cells.length)];
    }

    getWalkableNeighbors({ row, col }) {
        //ma convention perso : 1 = libre donc chemin | 0 = mur
        const neighbors = [];
        for (let dRow = -1; dRow <= 1; dRow++) {
            for (let dCol = -1; dCol <= 1; dCol++) {
                if (dRow === 0 && dCol === 0) continue;
                //ici les row + dRow et col + dCol représente la case voisine qu'on teste
                
                if (!this.isWalkable(row + dRow, col + dCol)) continue;  // hors grille ou mur

                const isDiagonal = dRow !== 0 && dCol !== 0;
                //diagonale et coté + en dessus ou en dessous pas libre, on saute.
                if (isDiagonal && (!this.isWalkable(row + dRow, col) || !this.isWalkable(row, col + dCol))) continue;
                
                if (!isDiagonal){
                    neighbors.unshift({ row: row + dRow, col: col + dCol });
                }else{
                    neighbors.push({ row: row + dRow, col: col + dCol });

                }
            }

        }
        return neighbors;
    }

    initFlowMap() {
        this.flowMap = new Matrix2D(this.rows, this.cols);
        this.flowMap.forEach((row, col) => this.flowMap.set(row, col, false));
    }

    //set row,col indique la case qu'on modifie et deuxième param = ce qu'on met dans cette case
    flowFieldTo(row, col) {
        this.initFlowMap();
        //case vers laquelle j'ai calculé le flot
        this.flowTarget = {row, col};
        //contient les cellules à explorer dans l'ordre de découverte
        const frontier = [];
        frontier.push({ row, col });
        //la destination contient ses propres coordonnées pour être marquée comme visitée
        this.flowMap.set(row, col, { row, col });

        while (frontier.length > 0) {
            
            const cell = frontier.shift();

            this.getWalkableNeighbors(cell).forEach(next => {
                //false = pas encore visitée
                if (this.flowMap.get(next.row, next.col) === false) {
                    //j'ajoute pr parcourir après
                    frontier.push(next);
                    
                    this.flowMap.set(next.row, next.col, cell);
                }
            });
        }
        //la destination n'a pas de prochaine case à rejoindre
        this.flowMap.set(row, col, false);
    }

    //prochaine case vers ma destination
    nextCell({row, col}){
        return this.flowMap.get(row, col);
    }

    //ces deux fonctions me permettent de ne plus
    //gérer le fait que ce soit "reachable" depuis
    //stage, mais bien depuis le pathfinding
    isSameCell(a,b){
        return a.row === b.row && a.col === b.col;
    }

    canReach(cell) {
        if (this.isSameCell(cell, this.flowTarget)) return true;
        return this.nextCell(cell) !== false;
    }

}