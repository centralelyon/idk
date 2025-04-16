let currCan

let markStroke = []

let markStrokePoint = []

function setup() {

    document.querySelectorAll(".markcan").forEach(function (d) {

        let rect = d.getBoundingClientRect();

        d.width = rect.width;
        d.height = rect.height;

        d.onpointerdown = onMouseDownMark
        d.onpointermove = onMouseMoveMark
        d.onpointerup = onMouseUpMark
    })
}

function onMouseDownMark(e) {
    let xy = getMousePos(e);

    markStrokePoint = [xy.x, xy.y];
    mouseDown = 1;

    currCan = e.target

}

function onMouseMoveMark(e) {
    if (mouseDown === 1) {

        let cont = currCan.getContext('2d');
        e.preventDefault()
        let xy = getMousePos(e);
        drawMark(cont, xy.x, xy.y);
        markStroke.push([...markStrokePoint])
        markStrokePoint = [xy.x, xy.y];
    }
}

function onMouseUpMark() {
    mouseDown = 0

    markStrokePoint = []
    markStroke = []

    let id = currCan.getAttribute("id")

    /*    let list = []
        if (id !== "middle") {

            for (let i = 0; i < strokes.length; i++) {
                list.push(strokes[i][id]);
            }
        } else {
            for (let i = 0; i < strokes.length; i++) {
                let tlist = strokes[i].points
                let t = Math.floor((tlist.length-1) / 2);
                list.push(strokes[i].points[t]);
            }
        }
        let marks = []

        for (let i = 0; i < list.length; i++) {
            marks.push(currCan);
        }*/

// drawList(marks,list)

    updateMainCanvas()
    currCan = undefined
}


function drawMark(cont, x, y) {

    // cont.lineCap = 'round';
    // cont.lineJoin = 'round';
    cont.beginPath();
    cont.lineWidth = 1
    cont.moveTo(...markStrokePoint);
    cont.lineTo(x, y);
    cont.stroke()
    cont.closePath();
}


function drawList(marks, coords) {

    let can = document.getElementById("main")
    let cont = can.getContext('2d');

    for (let i = 0; i < marks.length; i++) {

        cont.drawImage(marks[i], ...coords[i]);
    }

}


