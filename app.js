import Stage from "./class/Stage.js";

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const stage = new Stage(canvas);
const newMapButton = document.querySelector("#newMap");
newMapButton.addEventListener("click", () => stage.generateNewMap());



MainLoop
    .setUpdate((dt) => stage.update(dt))
    .setDraw(() => stage.draw(ctx))
    .start();