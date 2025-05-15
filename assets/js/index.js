let strokes = []

let strokePoint;
let currStroke = []
let mouseDown = 0
let currImg
let viewDim

let strokeId = -1

let switchStrokes = true

let paletteList = {}

let dataset = []

let databaseUri = "assets/data/"
let paletteUri = "assets/palettes/"
let dataset_list = [
    "lollipop.json"
]

let fixedPalettes = [
    "palette_anxiety.json",
    "palette_how.json"
]

let canList = ["start", "middle", "end", "angle1", "angle2", "angle3", "angle4", "angle5", "still", "slow", "normal", "speeding", "racing"]

let taboo = 5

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

    strokeId++
    let tdat = {}

    if (dataset.length > 0 && dataset.length > strokeId) {
        tdat = dataset[strokes.length];
    }

    strokes[strokeId] = {
        start: [...strokePoint],
        end: [...strokePoint],
        data: tdat,
        points: [[...strokePoint]]

    }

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

        strokes[strokeId].points = [...currStroke]
        strokes[strokeId].end = currStroke[currStroke.length - 1]
        updateMainCanvas()
    }
}

function onMouseUp() {
    mouseDown = 0

    strokePoint = []
    /*    let tdat = {}

        if (dataset.length > 0 && dataset.length > strokes.length) {
            tdat = dataset[strokes.length];
        }

        strokes.push({
                start: currStroke[0],
                end: currStroke[currStroke.length - 1],
                points: [...currStroke],
                data: tdat
            }
        )*/
    if (strokes[strokes.length - 1].points.length === 1) {
        strokes.pop()
        strokeId--

    } else {
        makeUpStuff(strokes[strokes.length - 1])


        updateMainCanvas()
        fillStrokes()
    }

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

function importIdk(e) {
    const reader = new FileReader();
    reader.onload = async function (e) {
        let jsonObj = JSON.parse(e.target.result);

        strokes = Object.keys(jsonObj.strokes).map(d => jsonObj.strokes[d]);

        for (const [key, value] of Object.entries(jsonObj.paletteList)) {
            let temp = jsonObj.paletteList[key];
            if (temp.canvas) {
                temp.canvas = await convertToCanvas(temp.canvas)
            }
            if (temp.ordinal) {
                for (let [tkey, tval] of Object.entries(temp.ordinal)) {

                    temp.ordinal[tkey] = await convertToCanvas(tval)
                }

            }


        }

        paletteList = jsonObj.paletteList;
        dataset = jsonObj.dataset;


        updateMainCanvas()
        fillStrokes()
        fillTable()
        strokeId = strokes.length - 1
        console.log(strokeId)

    }
    reader.readAsText(e.target.files[0]);
}

function exportIdk() {

    let tpalette = {}

    for (const [key, value] of Object.entries(paletteList)) {

        tpalette[key] = {...value}

        if (tpalette[key].canvas) {
            tpalette[key].canvas = tpalette[key].canvas.toDataURL("image/png")
        }
        if (tpalette[key].ordinal) {
            for (let [tkey, tval] of Object.entries(tpalette[key].ordinal)) {

                tpalette[key].ordinal[tkey] = tval.toDataURL("image/png")
            }

        }
    }
    let res = {
        strokes: {...strokes},
        paletteList: tpalette,
        dataset: dataset
    }
    download(JSON.stringify(res), "idk.json", "text/json");


}

function init() {

    // let container = document.getElementById("markCont")

    let can = document.getElementById("main")
    let rect = can.getBoundingClientRect();

    // container.style.height = rect.height + "px";
    can.width = rect.width;
    can.height = rect.height;

    can.onpointerdown = onMouseDown
    can.onpointermove = onMouseMove
    can.onpointerup = onMouseUp
    document.getElementById("imgLoader").addEventListener("change", importImg);
    document.getElementById("dataLoader").addEventListener("change", importData);
    document.getElementById("importPalette").addEventListener("change", importPalette);
    document.getElementById("loadIdk").addEventListener("change", importIdk);
    setup()

    can.ondragover = function (e) {
        e.preventDefault()
        this.classList.add("draggedover");
        // e.target.setAttribute("border", "1px solid red");
    }

    can.ondragleave = function (e) {
        e.preventDefault()
        this.classList.remove("draggedover");
        // e.target.setAttribute("border", "1px solid red");
    }


    can.ondrop = function (e) {
        e.preventDefault()
        this.classList.remove("draggedover");
        const file = e.dataTransfer.files[0];

        if (file !== undefined) {
            if (file.type === "image/png" || file.type === "image/jpeg") {
                const reader = new FileReader();

                reader.onload = function (e) {
                    purge()
                    loadImg(e.target.result)

                }
                reader.readAsDataURL(file);
            } else {
                console.log(file);
            }
        }
    }

    // enableDragOnMarks()

    let cans = document.querySelectorAll(".markcan")


    cans.forEach(can => {

        can.onclick = function (e) {

            if (markStroke.length === 0) {
                let id = can.getAttribute("id")

                loadEdit("", id, paletteList[id])
                resetMouseMove()
            } else {
                resetMouseMove()
            }

        }
    })

    fillTable()

    let sel = document.getElementById("datasetList")

    for (let i = 0; i < dataset_list.length; i++) {

        sel.innerHTML += "<option value='" + dataset_list[i] + "'>" + dataset_list[i] + " </option>"
    }

    sel.onchange = async function (e) {

        let val = this.value

        if (val === "none") {
            purge()
        } else {
            purge()
            let json = await d3.json(databaseUri + val).then(async data => {
                strokes = Object.keys(data.strokes).map(d => data.strokes[d]);

                for (const [key, value] of Object.entries(data.paletteList)) {
                    let temp = data.paletteList[key];
                    if (temp.canvas) {
                        temp.canvas = await convertToCanvas(temp.canvas)
                    }
                    if (temp.ordinal) {
                        for (let [tkey, tval] of Object.entries(temp.ordinal)) {

                            temp.ordinal[tkey] = await convertToCanvas(tval)
                        }

                    }


                }

                paletteList = data.paletteList;
                dataset = data.dataset;
                strokeId = strokes.length - 1

                updateMainCanvas()
                fillStrokes()
                fillTable()


            })
        }
    }


    let sel2 = document.getElementById("fixedPaletteList")

    for (let i = 0; i < fixedPalettes.length; i++) {

        sel2.innerHTML += "<option value='" + fixedPalettes[i] + "'>" + fixedPalettes[i] + " </option>"
    }

    sel2.onchange = async function (e) {
        let val = this.value

        if (val === "none") {
            purge()
        } else {

            d3.json(paletteUri + val).then(async data => {
                console.log(data);
                let platette = await json2PaletteData(data)

                loadEdit("", currPalette.event, platette)

                updateMainCanvas()
            })

        }
    }

}

function fillTable() {
    let table = document.getElementById("datasetTable")

    let headers = getKeys(dataset)
    let mess = ""
    for (let i = 0; i < headers.length; i++) {
        mess += "<th>" + headers[i] + "</th>"
    }
    for (let i = 0; i < dataset.length; i++) {
        let tmess = "<tr>"
        for (const [key, val] of Object.entries(dataset[i])) {
            tmess += `<td>${val}</td>`
        }
        mess += tmess + "</tr>"
    }

    table.innerHTML = mess;
}


function enableDragOnMarks() {

    let cans = document.querySelectorAll(".markcan")


    cans.forEach(can => {

        can.ondragover = function (e) {
            e.preventDefault()
            this.classList.add("draggedover");
        }

        can.ondragleave = function (e) {
            e.preventDefault()
            this.classList.remove("draggedover");
        }

        can.ondrop = function (e) {
            e.preventDefault()
            this.classList.remove("draggedover");
            const file = e.dataTransfer.files[0];


            if (file !== undefined) {
                if (file.type === "image/png" || file.type === "image/jpeg") {
                    const reader = new FileReader();

                    reader.onload = function (e) {
                        let im = new Image();
                        im.crossOrigin = "Anonymous";
                        im.onload = function () {

                            let cont = can.getContext('2d');
                            cont.drawImage(im, 0, 0, can.width, can.height);

                            updateMainCanvas()
                        }
                        im.src = e.target.result
                    }

                    reader.readAsDataURL(file);
                } else {
                    console.log(file);
                }
            }

        }
    })


}

function makeUpStuff(stroke) {

    const points = stroke.points
    let orrs = [0]
    let speed = [] // ratio canvas ?
    let window = 5

    for (let i = 1; i < points.length; i++) {
        let ang = get_orr(points[i - 1], points[i])
        orrs.push((ang + 360) % 360) //TODO: THis may be false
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

function importImg(e) {
    const reader = new FileReader();

    reader.onload = function (e) {
        purge()
        loadImg(e.target.result);
    }
    reader.readAsDataURL(e.target.files[0]);
}

function importPalette(e) {
    const reader = new FileReader();

    reader.onload = async function (e) {

        let data = JSON.parse(e.target.result);

        let platette = await json2PaletteData(data)

        loadEdit("", currPalette.event, platette)

        updateMainCanvas()


    }
    reader.readAsText(e.target.files[0]);

}

function importData(e) {
    const reader = new FileReader();

    reader.onload = function (e) {
        // console.log(e.target.result);
        let rows = e.target.result.split('\n');

        let data = rows.slice(1, rows.length - 1).map(d => d.split(","))
        let keys = rows[0].split(",")

        let res = []

        for (let i = 0; i < data.length; i++) {

            let t = {}

            for (let j = 0; j < keys.length; j++) {
                t[keys[j]] = data[i][j];
            }
            res.push(t);
        }

        dataset = res

        fillTable()

        for (let i = 0; i < strokes.length; i++) {
            if (i < dataset.length) {
                strokes[i].data = dataset[i]
            }
        }
        updateMainCanvas()
    }
    reader.readAsText(e.target.files[0]);
}


function purge() {
    strokes = []

    currStroke = []

    let can = document.getElementById("main")

    let cont = can.getContext('2d');

    cont.clearRect(0, 0, can.width, can.height);
}


function loadImg(src) {

    let im = new Image();
    im.crossOrigin = "Anonymous";

    im.onload = function () {
        currImg = im
        im.crossOrigin = "anonymous";
        let can = document.getElementById("main")

        let cont = can.getContext('2d');

        // let rate = fixRatio2([im.width, im.height], [can.getBoundingClientRect().width, 9999])

        let t = Math.round((im.height * can.getBoundingClientRect().width) / im.width)
        viewDim = [can.getBoundingClientRect().width, t]

        can.width = viewDim[0]
        can.style.width = viewDim[0] + 'px';
        can.style.height = viewDim[1] + "px"
        can.height = viewDim[1]

        cont.save()
        cont.globalAlpha = 0.5


        // cont.drawImage(im, 0, 0, rate[0], rate[1])
        cont.drawImage(im, 0, 0, viewDim[0], viewDim[1]);
        cont.restore()
    };

    im.src = src

}

function switchDisplay() {
    switchStrokes = !switchStrokes

    displayStrokes()
}

function displayStrokes() {

    let can = document.getElementById("main")

    let cont = can.getContext('2d');


    cont.clearRect(0, 0, can.width, can.height);

    if (switchStrokes) {


        for (let i = 0; i < strokes.length; i++) {

            cont.beginPath();
            cont.lineWidth = 1
            for (let j = 1; j < strokes[i].points.length; j++) {
                cont.moveTo(...strokes[i].points[j - 1]);
                cont.lineTo(...strokes[i].points[j]);

            }
            cont.stroke()
            cont.closePath();
        }
    }

}

/*

function displayMarks() {


    for (let i = 0; i < canList.length; i++) {

        let tcan = document.getElementById(canList[i]);


        if (!isCanvasBlank(tcan)) {

            let list = getMarksData(canList[i])
            list.forEach(elem => {

                let marks = elem.map(d => tcan);
                drawList(marks, elem)
            })

        }
    }
}
*/

function displayMarksV2() {

    for (const [key, value] of Object.entries(paletteList)) {
        if (value.type === "all") {
            let list = getMarksData(key); // a list per stroke
            list.forEach((elem, i) => {

                let marks = elem.map(d => value.canvas);
                drawList(marks, elem, value, strokes[i])
            })

        } else if (value.type === "ordinal") {
            let list = getMarksData(key);
            list.forEach((elem, i) => {
                let scale = value.ordinal
                if (!scale) {
                    scale = {}
                }
                let can = scale[strokes[i].data[value.ordinalKey]]

                if (!can) {
                    can = document.createElement("canvas");
                    const ref = document.getElementById("paletteCan")

                    can.width = ref.width
                    can.height = ref.height

                    let context = can.getContext('2d')

                    context.font = "10 Arial";
                    context.fillText("no data", can.width / 2, can.height / 2);

                }
                let marks = elem.map(d => can);
                drawList(marks, elem, value, strokes[i])
            })

        }
    }


    /*    for (let i = 0; i < canList.length; i++) {

            let tcan = document.getElementById(canList[i]);


            if (!isCanvasBlank(tcan)) {

                let list = getMarksData(canList[i])
                list.forEach(elem => {

                    let marks = elem.map(d => tcan);
                    drawList(marks, elem)
                })

            }
        }*/
}


function getMarksData(type) {
    let list = []

    if (["middle", "start", "end"].indexOf(type) !== -1) {
        list = makeStrokeData(type)

    } else if (["angle1", "angle2", "angle3", "angle4", "angle5"].indexOf(type) !== -1) {
        list = makeAngleData(type)

    } else if (["still", "slow", "normal", "speeding", "racing"].indexOf(type) !== -1) {
        list = makeSpeedData(type)
    }
    return list
}


function makeStrokeData(type) { //START MIDDLE END
    let res = []
    // console.log(type);
    for (let j = 0; j < strokes.length; j++) {
        let list = []

        if (type !== "middle") {

            // for (let i = 0; i < strokes.length; i++) {
            // console.log(strokes[i]);
            list.push(strokes[j][type]);
            // }
        } else {

            let tlist = strokes[j].points
            let t = Math.floor((tlist.length - 1) / 2);
            list.push(strokes[j].points[t]);

        }
        res.push([...list]);
    }
    return res;
}


function makeAngleData(type) {
    let res = []

    let range = [[0, 90], [90, 135], [135, 180], [180, 270], [270, 359]]

    let id = +type.slice(type.length - 1) - 1

    console.log(range[id])
    for (let j = 0; j < strokes.length; j++) {


        let indices = strokes[j].orientation.map((d, i) => (d > range[id][0] && d < range[id][1]) ? i : -1).filter(i => i >= 0)

        let coords = indices.map(d => strokes[j].points[d])
        res.push([...coords]);
    }

    return res;
}


function makeSpeedData(type) {

    let res = []

    let refCan = document.getElementById("main")
    let w = refCan.width

    let range = [[0, w * 0.01], [w * 0.01, w * 0.05], [w * 0.05, w * 0.015], [w * 0.015, w * 0.3], [w * 0.3, w]]
    let id = ["still", "slow", "normal", "speeding", "racing"].indexOf(type)

    for (let j = 0; j < strokes.length; j++) {
        let indices = strokes[j].speed.map((d, i) => (d > range[id][0] && d < range[id][1]) ? i : -1).filter(i => i >= 0)
        let coords = indices.map(d => strokes[j].points[d])
        res.push([...coords]);
    }
    return res;
}

//this filters indices,
// it cannot be used to spread marks among strokes
function applyTaboo(indices, n) {
    let res = (indices.length > 0 ? [indices[0]] : [])
    let last = indices[0]

    for (let i = 1; i < indices.length; i++) {

        if (last + n > indices[i]) {
            res.push(indices[i])
        }
    }
    return res
}

function updateMainCanvas() {

    displayStrokes()
    displayMarksV2()
    fillStrokesCanvas()
    // displayMarks()
}


function deleteStroke(id) {

    strokes.splice(id, 1);
    strokeId--

    updateMainCanvas()
    fillStrokes()

    document.querySelectorAll(".content").forEach(d => d.style.display === "none")
}

function fillStrokes() {


    let cont = document.getElementById("strokeList")

    cont.innerHTML = ``


    for (let i = 0; i < strokes.length; i++) {
        let tstroke = document.createElement("div")

        tstroke.setAttribute("id", `stroke_${i}`)
        tstroke.classList.add("strokeElem")
        tstroke.classList.add("collapsible")


        let tdat = document.createElement("div")

        tdat.setAttribute("id", `tdat_${i}`)
        tdat.classList.add("content")
        tdat.style.display = "none"

        for (const [key, value] of Object.entries(strokes[i].data)) {

            tdat.innerHTML += "" +

                "<div class='dataCont'>" +
                "<p class='dataKey label'>" + key + "</p>" +
                "<p class='dataVal'>" + value + "</p>" +
                "</div>"
        }


        tdat.innerHTML += "<div class='buttonImg'>" +
            "<img style='width: 13px' src='assets/images/buttons/plus.png' onclick=' toogleAdd(" + i + ")' id='dataStroke_" + i + "' class='lightBorder dataPlus'/> " +
            " </div>"


        tstroke.innerHTML = "" +
            "<div class='label'>" +
            "Stroke " + i +
            "" +
            "</div>" +
            "<div class='buttonImg'>" +
            "<img style='width: 15px;position: absolute;left:3px;top: 3px'  src='assets/images/buttons/del.png'  onclick='deleteStroke(" + i + ")' class='lightBorder' >" +
            /*           "<div>" +
                       "<p style='font-weight: 600'> Data</p>" +
                       "</div>" +*/
            "</div>" +
            "<div class='strokeCanList'>" +
            "<canvas stroke='" + i + "' type='start' class='stCan previewCan'></canvas>" +
            "<canvas stroke='" + i + "' type='middle' class='mdCan  previewCan'></canvas>" +
            "<canvas stroke='" + i + "' type='end' class='enCan  previewCan'></canvas>" +
            "</div>"

        tstroke.append(tdat)

        tstroke.onclick = function (e) {
            if (!e.target.classList.contains("dataPlus") && !e.target.matches("input") && !e.target.matches("img")) {
                this.classList.toggle("active");
                let id = this.getAttribute("id").split("_")[1]

                let content = document.getElementById("tdat_" + id)

                if (content) {
                    if (content.style.display === "block") {
                        content.style.display = "none";
                    } else {
                        content.style.display = "block";
                    }
                }
            }
        }


        cont.appendChild(tstroke)
    }
    fillStrokesCanvas()
}


function fillStrokesCanvas() {

    let pals = Object.keys(paletteList)
    let conv = {
        "end": ".enCan",
        "start": ".stCan",
        "middle": ".mdCan",
    }

    for (let i = 0; i < pals.length; i++) {

        document.querySelectorAll(conv[pals[i]]).forEach(d => {
            const stId = d.getAttribute("stroke")
            const cont = d.getContext("2d")
            let mark = getMark(paletteList[pals[i]], strokes[stId])
            cont.fillStyle = "#FFF"
            cont.fillRect(0, 0, d.width, d.height)
            cont.drawImage(mark, 0, 0, d.width, d.height)
        })

    }
}

function getMark(palette, stroke) {

    if (palette.type === "all") {
        return palette.canvas
    } else if (palette.type === "ordinal") {
        if (palette.ordinalKey) {
            const tval = stroke.data[palette.ordinalKey]
            if (tval) {
                if (palette.ordinal[tval])
                    return palette.ordinal[tval]
            }
        }


    }
    let none = document.createElement("canvas")
    none.width = 50
    none.height = 50

    let cont = none.getContext("2d")
    cont.fillStyle = "#FFF"
    cont.fillRect(0, 0, none.width, none.height)
    return none

}

function toogleAdd(id) {

    let cont = document.getElementById("tdat_" + id);

    let form = document.createElement("div");
    form.classList.toggle("formData");
    form.setAttribute("id", `dataForm_${id}`);

    form.innerHTML = `<input id="dataKey_${id}" placeholder="name" type="text" value="">` +
        `<input id="dataVal_${id}" type="text" placeholder="value" value="">` +
        `<button id="dataok_${id}" onclick="dataValidate(${id})"> ok</button>`

    cont.appendChild(form)

}


function dataValidate(id) {

    // let id = this.getAttribute("id").split("_")[1]

    let key = document.getElementById("dataKey_" + id).value;
    let val = document.getElementById("dataVal_" + id).value;


    document.getElementById("dataForm_" + id).remove()


    let dataCont = document.createElement("div");
    dataCont.classList.add("dataCont");

    dataCont.innerHTML = `<p style="font-weight: 700"> ${key} </p>` +
        `<p> ${val} </p>`

    document.getElementById("tdat_" + id).prepend(dataCont)


}