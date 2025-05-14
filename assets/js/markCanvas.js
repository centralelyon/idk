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
    e.preventDefault()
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

function onMouseUpMark(e) {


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


    currPalette = {
        anchorX: "start",
        anchorY: "start",
        anchor: [0.5, 0.5],
        rotate: "none",
        paletteSize: "uniform",
        sizeVal: "100",
        paletteType: "all",
        type: "all",
        event: id,
        canvas: cloneCanvas(e.target),
    }

    if (!paletteList[id]) {
        paletteList[id] = currPalette;
    } else {
        paletteList[id].canvas = cloneCanvas(e.target)
    }


    updateMainCanvas()
    currCan = undefined
}


function resetMouseMove() {

    mouseDown = 0
    markStrokePoint = []
    markStroke = []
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


function drawList(marks, coords, params = {}, stroke) {

    let can = document.getElementById("main")
    let cont = can.getContext('2d');


    for (let i = 0; i < marks.length; i++) {

        let w = marks[i].width;
        let h = marks[i].height;
        let x = coords[i][0]
        let y = coords[i][1]

        if (params?.colorType) {
            if (params?.colorType === "uniform") {
                if (params?.colorVal) {
                    const tcol = hexToRgb(params?.colorVal)
                    marks[i] = toColor(marks[i], tcol.r, tcol.g, tcol.b, 210)
                }

            } else if (params?.colorType === "ordinal") {
                if (params?.colorVals && params?.colorKey) {
                    if (stroke?.data?.[params.colorKey]) {
                        const tcol = hexToRgb(stroke.data[params.colorKey])
                        console.log(tcol);
                        marks[i] = toColor(marks[i], tcol.r, tcol.g, tcol.b, 210)
                    }


                }
            }


        }

        if (params?.paletteSize) {
            if (params?.paletteSize === "uniform") {
                w = w * ((+params.sizeVal) / 100);
                h = h * ((+params.sizeVal) / 100);
            } else if (params?.paletteSize === "linear") {
                const dat = stroke.data[params.sizeEncodeKey]
                if (dat) {
                    const domain = d3.extent(dataset.map(d => +d[params.sizeEncodeKey]))
                    let scale = d3.scaleLinear(domain, params.sizeScale.map(d => d / 100))
                    w = w * scale(+dat);
                    h = h * scale(+dat);
                }

            }
        }

        // let pt = setAnchorPoint(params.anchorX, params.anchorY, params.sizeVal, [w,h]);
        // let pt = setAnchorPoint(params.anchorX, params.anchorY, params.sizeVal, marks[i]);
        let pt = setAnchorPoint2(params.anchor, params.sizeVal, marks[i]);

        x -= pt.x;
        y -= pt.y;

        cont.save()
        if (params?.rotate) {
            if (params.rotate === "snap") {
                let ang = getAngle(params, stroke) //TODO: this call of strokes may cause some issues


                // let tx = coords[i][0] - pt.x// + w / 2
                // let ty = coords[i][1] - pt.y //+ h / 2

                let tx = coords[i][0]
                let ty = coords[i][1]

                cont.translate(tx, ty);
                cont.rotate(ang * (Math.PI / 180));


                cont.drawImage(marks[i], -pt.x, -pt.y, w, h)
                cont.translate(-tx, -ty);


                // cont.rotate(-ang * (Math.PI / 180));

            } else {
                cont.drawImage(marks[i], x, y, w, h)
            }

        }

        // cont.drawImage(marks[i], x, y, w, h)

        cont.restore();
        // cont.arc(x, y, 5, 0, 2 * Math.PI);
    }

}

function setAnchorPoint2(anchor, percent, can) {
    let padding = 0.01

    const w = can.width
    const h = can.height

    if (!anchor)
        anchor = [0.5, 0.5]


    if (!percent) {
        percent = 1
    } else {
        percent = (+percent) / 100;
    }

    let x = (w * percent) * anchor[0]
    let y = (h * percent) * anchor[1]

    return {x: x, y: y}
}

function setAnchorPoint(anchorX, anchorY, percent, can) {
    let padding = 0.01

    const w = can.width
    const h = can.height


    if (!anchorY) {
        anchorY = "start"
    }
    if (!anchorX) {
        anchorX = "start"
    }
    if (!percent) {
        percent = 1
    } else {
        percent = (+percent) / 100;
    }


    let x = (w * percent) * padding
    let y = (h * percent) * padding

    if (anchorX === "end") {
        x = (w * percent) * (1 - padding)
    } else if (anchorX === "middle") {
        x = (w * percent) * 0.5
    }


    if (anchorY === "end") {
        y = (h * percent) * (1 - padding)
    } else if (anchorY === "middle") {
        y = (h * percent) * 0.5
    }

    return {x: x, y: y}
}


function getAngle(params, stroke) {

    let rad = 0


    if (params.event === "end" && stroke.points.length > 2) {
        rad = get_orr(stroke.points[stroke.points.length - 2], stroke.points[stroke.points.length - 1]);

    } else if (params.event === "start") {
        rad = get_orr(stroke.points[1], stroke.points[0]);

    } else if (params.event === "middle") {
        let mid = Math.floor(stroke.points.length / 2);
        rad = get_orr(stroke.points[mid], stroke.points[mid + 1]);
    }

    rad = (rad + 360) % 360        //TODO: THis may be false
    return rad + 90
}
