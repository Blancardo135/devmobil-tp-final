import Vector2D from "../class/Vector2D.js";

export function onPointerDown(element, cb){
    element.addEventListener("pointerdown", (e)=>{
        cb(new Vector2D({
            x: e.clientX,
            y: e.clientY,
        }));
    })
}