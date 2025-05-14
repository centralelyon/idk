let editMode = "pen"
let editCanDown = 0
let editStroke = []
let editStrokePoint = []
let dragdown = 0

function setCanEvents() {
    let can = document.getElementById("paletteCan")


    can.onpointerdown = (e) => {

        if (editMode === "pen" || editMode === "eraser") {
            editCanDown = 1
            let xy = getMousePos(e);
            editStroke = [xy.x, xy.y];
        }
    }

    can.onpointermove = (e) => {
        if (editCanDown === 1) {
            const cont = can.getContext("2d");
            let xy = getMousePos(e);
            cont.save()
            if (editMode === "eraser") {
                cont.globalCompositeOperation = 'destination-out';
            }
            if (editMode === "pen" || editMode === "eraser") {

                cont.beginPath();
                cont.lineWidth = 1 + (editMode === "eraser" ? 2 : 0)
                cont.moveTo(...editStroke);
                cont.lineTo(xy.x, xy.y);
                cont.stroke()
                cont.closePath();

                editStroke = [xy.x, xy.y];

                let key = currPalette.event
                let type = paletteList[key].type

                if (type === "all") {
                    paletteList[key].canvas = cloneCanvas(cont.canvas);
                } else if (type === "ordinal") {
                    let n = document.getElementById("markScale").value
                    if (!paletteList[key].ordinal) {
                        paletteList[key].ordinal = {}
                    }
                    let tkey = paletteList[key].ordinalKeys[n]
                    paletteList[key].ordinal[tkey] = cloneCanvas(cont.canvas);
                }


                //TODO: save edits here before update
                updateMainCanvas()
            } else {


            }
            cont.restore()
        }
    }


    can.onpointerup = (e) => {

        if (editMode === "pen" || editMode === "eraser") {
            editCanDown = 0
            editStroke = [];

        }
    }

    let g = document.getElementById("anchorCursor");
    let svg = document.getElementById("anchorSvg");

    g.onpointerdown = (e) => {
        e.preventDefault()
        let xy = getMousePos(e);
        dragdown = 1


    }

    svg.onpointermove = (e) => {
        e.preventDefault()
        let xy = getMousePos(e);
        if (dragdown === 1) {
            d3.selectAll("circle")
                .attr("cx", xy.x)
                .attr("cy", xy.y)

            let dat = paletteList[currPalette.event];


            dat.anchor = [xy.x / 150, xy.y / 150]; //TODO: this needs to be resilient to canvas size changes

            updateMainCanvas()
        }


    }


    svg.onpointerleave = (e) => {
        e.preventDefault()
        dragdown = 0

    }


    svg.onpointerup = (e) => {
        e.preventDefault()
        dragdown = 0

    }


}


function setPen() {

    document.querySelectorAll(".selectedMode").forEach(e => {
        e.classList.remove("selectedMode");
    })

    document.getElementById("editPen").classList.add("selectedMode");
    editMode = "pen"
    document.getElementById("anchorSvg").classList.add("hidden");
}


function setEraser() {

    document.querySelectorAll(".selectedMode").forEach(e => {
        e.classList.remove("selectedMode");
    })

    document.getElementById("editEraser").classList.add("selectedMode");
    editMode = "eraser"

    document.getElementById("anchorSvg").classList.add("hidden");
}

function setupAnchor() {
    document.querySelectorAll(".selectedMode").forEach(e => {
        e.classList.remove("selectedMode");
    })


    document.getElementById("anchorSvg").classList.toggle("hidden");
    document.getElementById("editAnchor").classList.add("selectedMode");

}