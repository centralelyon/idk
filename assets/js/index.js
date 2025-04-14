const strokes = []

let strokePoint;
let currStroke = []
let mouseDown = 0


function docReady(fn) {
    // see if DOM is already available
    if (document.readyState === "complete" || document.readyState === "interactive") {
        // call on next available tick
        setTimeout(fn, 1);
    } else {
        document.addEventListener("DOMContentLoaded", fn);
    }
}


docReady(init)

function getMousePos(e) {
    let o = {};

    if (e.offsetX) {
        o.x = e.offsetX
        o.y = e.offsetY
    } else if (e.layerX) {
        o.x = e.layerX
        o.y = e.layerY
    }
    return o;
}


function onMouseDown(e) {
    let xy = getMousePos(e);

    strokePoint = [xy.x, xy.y];
    mouseDown = 1;

}

function onMouseMove(e) {
    if (mouseDown === 1) {
        let can = document.getElementById("main")
        let cont = can.getContext('2d');
        e.preventDefault()
        let xy = getMousePos(e);
        draw(cont, xy.x, xy.y);
        currStroke.push([...strokePoint])
        strokePoint = [xy.x, xy.y];
    }
}

function onMouseUp() {
    mouseDown = 0

    strokePoint = []

    strokes.push({
            start: currStroke[0],
            end: currStroke[currStroke.length - 1],
            points: [...currStroke]
        }
    )
    makeUpStuff(strokes[strokes.length - 1])

    currStroke = []
}


function draw(cont, x, y) {

    // cont.lineCap = 'round';
    // cont.lineJoin = 'round';
    cont.beginPath();
    cont.lineWidth = 1
    cont.moveTo(...strokePoint);
    cont.lineTo(x, y);
    cont.stroke()
    cont.closePath();
}

function init() {

    let container = document.getElementById("markCont")

    let can = document.getElementById("main")
    let rect = can.getBoundingClientRect();

    container.style.height = rect.height + "px";
    can.width = rect.width;
    can.height = rect.height;

    can.onpointerdown = onMouseDown
    can.onpointermove = onMouseMove
    can.onpointerup = onMouseUp

    setup()
}


function makeUpStuff(stroke) {

    const points = stroke.points
    let orrs = [0]
    let speed = [] // ratio canvas ?
    let window = 5

    for (let i = 1; i < points.length; i++) {
        let ang = get_orr(points[i - 1], points[i])

        console.log(points[i - 1], points[i]);
        console.log(ang);
        orrs.push(ang)
    }


    for (let i = 0; i < points.length; i++) {
        let min = Math.max(0, i - window)
        let max = Math.min(points.length, i + window)

        let twin = points.slice(min, max)

        let dist = 0
        if (twin.length > 1) {
            for (let i = 1; i < twin.length; i++) {
                dist += euclidian_dist(twin[i - 1], twin[i])
            }
        }
        speed.push(dist)
    }


    stroke.speed = speed
    stroke.orientation = orrs

}