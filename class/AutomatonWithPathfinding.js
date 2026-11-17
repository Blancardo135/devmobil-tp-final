import Automaton from "./Automaton.js";

export default class AutomatonWithPathfinding extends Automaton {

    isWalkable(row, col) {
        return this.grid.isValidIndex(row, col) && this.isAlive(row, col);
    }

    getWalkableNeighbors({ row, col }) {
        //ma convention perso : 1 = libre donc vert | 0 = mur donc rouge
        const neighbors = [];
        for (let dRow = -1; dRow <= 1; dRow++) {
            for (let dCol = -1; dCol <= 1; dCol++) {
                if (dRow === 0 && dCol === 0) continue; // la case elle-même
                //ici les row + dRow et col + dCol représente la case voisine qu'on teste
                //si le voisin est pas praticable on continue
                if (!this.isWalkable(row + dRow, col + dCol)) continue;  // hors grille ou mur

                const isDiagonal = dRow !== 0 && dCol !== 0;
                //diagonale et coté + en dessus ou en dessous pas libre, on saute.
                if (isDiagonal && (!this.isWalkable(row + dRow, col) || !this.isWalkable(row, col + dCol))) continue;

                neighbors.push({ row: row + dRow, col: col + dCol });
            }

        }
        return neighbors;
    };

    initFlowMap() {
        this.flowMap = Array.from(
            { length: this.rows },
            () => Array(this.cols).fill(null),
        );
    }

    //on calcule pour chaque case libre sur la grille les cases voisines pour s'en rapprocher
    flowFieldTo(row, col) {
        this.initFlowMap();
        //destination considérée comme libre
        const destination = { row, col };
        //contient les cellules à explorer dans l'ordre de decouverte
        const frontier = [destination];
        this.flowMap[row][col] = destination;

        for (let index = 0; index < frontier.length; index++) {
            //la case qu'on explore en direct
            const cell = frontier[index];

            //on va parcourir les voisins praticables
            for (const next of this.getWalkableNeighbors(cell)) {
                //si deja une valeur => deja exploré
                if (this.flowMap[next.row][next.col] !== null) continue;
                //en gros ici dans la case next on donne l'emplacement de "cell"
                this.flowMap[next.row][next.col] = cell;
                frontier.push(next);
            }
        }
    }

}