import Vector2D from "./Vector2D.js";

export default class Circle {
    constructor({
        position = new Vector2D(),
        radius = 100,
        color = "hsl(0, 100%, 48%)",
        velocity = Vector2D.fromAngle(0),
    } = {}) {
        this.position = position;
        this.radius = radius;
        this.color = color;
        this.velocity = velocity;
    }

    // dt correspond au temps écoulé depuis la dernière image affichée.
    /* Le déplacement de la position = vélocité × temps écoulé.
       Avec une vitesse exprimée en pixels/ms et dt en ms,
       le résultat est exprimé en pixels. */
    update(dt) {
        this.position.x += this.velocity.x * dt;
        this.position.y += this.velocity.y * dt;
    }


    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    compareRadius(circleB) {
        if (this.radius < circleB.radius) {
            return -1;
        } else if (this.radius === circleB.radius) {
            return 0;
        } else {
            return 1;
        }
    }
}