import Automaton from "./Automaton.js";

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
        //ma convention perso : 1 = libre donc vert | 0 = mur donc rouge
        const neighbors = [];
        for (let dRow = -1; dRow <= 1; dRow++) {
            for (let dCol = -1; dCol <= 1; dCol++) {
                if (dRow === 0 && dCol === 0) continue;
                //ici les row + dRow et col + dCol représente la case voisine qu'on teste
                //si le voisin est pas praticable on continue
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
    };

    initFlowMap() {
        this.flowMap = [];
        for (let row = 0; row < this.rows; row++) {
            this.flowMap[row] = [];
            for (let col = 0; col < this.cols; col++) {
                this.flowMap[row][col] = false;
            }
        }
    }

    //on calcule pour chaque case libre de la grille la case voisine à rejoindre pour se rapprocher de la destination
    flowFieldTo(row, col) {
        this.initFlowMap();
        //case vers laquelle j'ai calculé le flot
        this.flowTarget = {row, col};
        //contient les cellules à explorer dans l'ordre de découverte
        const frontier = [];
        frontier.push({ row, col });
        //la destination contient ses propres coordonnées pour être marquée comme visitée
        this.flowMap[row][col] = { row, col };

        while (frontier.length > 0) {
            //je retire psq je l'explore
            const cell = frontier.shift();

            this.getWalkableNeighbors(cell).forEach(next => {
                //false = pas encore visitée
                if (this.flowMap[next.row][next.col] === false) {
                    //j'ajoute pr parcourir après
                    frontier.push(next);
                    //prochain pas vers la destination
                    this.flowMap[next.row][next.col] = cell;
                }
            });
        }
        //la destination n'a pas de prochaine case à rejoindre
        this.flowMap[row][col] = false;
    };

    //prochaine case vers ma destination
    nextCell({row, col}){
        return this.flowMap[row][col];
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