let currPalette;
let ordinalStringKeys = []

function loadEdit(type, title, paletteData = {}) {

    document.getElementById("strokeView").classList.add("hidden");
    document.getElementById("paletteView").classList.remove("hidden");
    document.getElementById("paletteTitle").innerHTML = title;

    let container = document.getElementById("paletteControls")

    let t = document.querySelector("#paletteControls2")

    if (t !== null) {
        t.remove()
    }

    let specControls = document.createElement("div");

    specControls.setAttribute("id", "paletteControls2");

    //todo:
    // - change min and max of ordinal scales

    let paletteKeys = Object.keys(paletteData);


    let controlsId = ["rotate", "paletteSize", "sizeVal"];

    specControls.innerHTML = ""
    // " <p class='paletteLabel'> Ordinal Value : </p><input id='OrdinalRange' value='0' type='range' min='0' max='10'> <p class='palVal' id='ordVal'> 0</p>" +

    /*
            "<p class='paletteLabel'> Anchor X: </p>" +
            " <select id='anchorX'>" +
            "<option value='start'> start </option>" +
            "<option value='middle'> middle </option>" +
            "<option value='end'> end </option>" +
            "</select>" +

            "<p class='paletteLabel'> Anchor Y: </p>" +
            " <select id='anchorY'>" +
            "<option value='start'> start </option>" +
            "<option value='middle'> middle </option>" +
            "<option value='end'> end </option>" +
            "</select>" +
    */

    /*    "<p class='paletteLabel'> Rotate: </p>" +
        "<select id='rotate'>" +
        "<option value='none'> None</option>" +
        "<option value='snap'> Snap</option>" +
        "<option value='encode'>Encode</option>" +
        "</select>" +

        "<p class='paletteLabel'> Size </p>" +
        " <select id='paletteSize'>" +
        "<option value='uniform' selected> uniform </option>" +
        "<option value='encode'> encode </option>" +
        "</select>" +

        " <p  class='paletteLabel'> Size (%) : </p>" +
        "<input id='sizeVal' value='100' type='range' min='0' max='100' step='5'>" +
        " <p class='palVal' id='palSIze'> 100</p>"*/


    currPalette = {
        anchorX: "start",
        anchorY: "start",
        anchor: [0.5, 0.5],
        rotate: "none",
        paletteSize: "uniform",
        sizeVal: "100",
        paletteType: "all",
        type: "all",
        event: title
    }


    container.append(specControls);

    for (let i = 0; i < paletteKeys.length; i++) {
        currPalette[paletteKeys[i]] = paletteData[paletteKeys[i]]
        if (controlsId.indexOf(paletteKeys[i]) !== -1) {
            let elem = document.getElementById(paletteKeys[i]);
            elem.value = paletteData[paletteKeys[i]];
        }

    }

    paletteList[title] = currPalette;

    setPaletteEvents(title)
    setCanEvents()
    let can = document.getElementById("paletteCan")
    let cont = can.getContext("2d")
    cont.clearRect(0, 0, can.width, can.height)
    can.setAttribute("value", title)
    if (currPalette.type === "ordinal") {
        let sel = document.getElementById("paletteType")

        setupOrdinal(currPalette.ordinalKey)

        // container.classList.toggle("hidden");
        sel.value = "ordinal"

        let tkeys = Object.keys(currPalette.ordinal);

        if (tkeys.length > 0) {
            console.log(currPalette.ordinal[tkeys[0]]);
            if (currPalette.ordinal[tkeys[0]]) {
                let cont = can.getContext("2d")
                cont.drawImage(currPalette.ordinal[tkeys[0]], 0, 0, can.width, can.height);
            }
        }


    } else {
        if (paletteList[title].canvas) {
            let cont = can.getContext("2d")
            cont.drawImage(paletteList[title].canvas, 0, 0, can.width, can.height);
        }
    }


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

                reader.onload = function (e) { //TODO: choose size somewheregit
                    let im = new Image();
                    im.crossOrigin = "Anonymous";
                    im.onload = function () {

                        let cont = can.getContext('2d');
                        cont.drawImage(im, 0, 0, can.width, can.height);

                        let id = can.getAttribute("value")


                        if (paletteList[id]) {

                            let type = paletteList[id].type;

                            if (type === "all") {
                                paletteList[id].canvas = cloneCanvas(can);
                            } else if (type === "ordinal") {
                                let num = +document.getElementById('markScale').value;
                                let key = document.getElementById("paletteDataKey").value

                                if (!paletteList[id].hasOwnProperty("ordinal")) {
                                    paletteList[id]["ordinal"] = {}
                                }
                                paletteList[id]["ordinal"][num] = cloneCanvas(can)
                                paletteList[id]["ordinalKey"] = key
                            }

                        } else {
                            let type = document.getElementById("paletteType").value
                            if (type === "all") {
                                paletteList[id] = {
                                    type: type,
                                    canvas: cloneCanvas(can),
                                    event: id
                                }
                            }
                        }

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
}


function switch2strokes() {

    document.getElementById("paletteView").classList.add("hidden");
    document.getElementById("strokeView").classList.remove("hidden");

}


function getRange(key) {
    return [...new Set(dataset.map(d => d[key]))].filter(d => d !== undefined)
}


function setupOrdinal(id = "") {
    document.querySelectorAll(".ordinalControl").forEach(d => d.classList.remove("hidden"))

    let select = document.getElementById("paletteDataKey");
    let tkeys = Object.keys(dataset[0]) //TODO: Get all keys if they may vary from datarows

    select.innerHTML = ""
    for (let i = 0; i < tkeys.length; i++) {
        select.innerHTML += "<option value='" + tkeys[i] + "'>" + tkeys[i] + "</option>"
    }

    let tid = tkeys.indexOf(id);
    let range
    if (tid > -1) {
        range = getRange(tkeys[tid]);
        select.value = tkeys[tid];
    } else {
        range = getRange(tkeys[0]);
        tid = 0
    }

    paletteList[currPalette.event].ordinalKeys = range
    paletteList[currPalette.event].ordinalKey = tkeys[tid]

    let rangElem = document.getElementById("markScale");
    let valElem = document.getElementById("markScaleValue");

    rangElem.value = 0
    valElem.innerHTML = range[0]

    rangElem.setAttribute("min", 0);
    rangElem.setAttribute("max", range.length - 1);
    rangElem.setAttribute("value", 0);
}

function setPaletteEvents(id, params = {}) {

    document.getElementById("colorPaletteKeys").oninput = function () {
        let cont = document.getElementById("colorPaletteDataRows")
        cont.innerHTML = ""

        let range = getRange(this.value);
        for (let i = 0; i < range.length; i++) {

            let tdiv = document.createElement("div");
            tdiv.innerHTML = "<div class='colorCell'>" + range[i] + "</div>" +
                "<div class='colorCell'><input type='color'></div>"

            cont.appendChild(tdiv);
        }


        paletteList[id].colorKey = this.value
    }


    document.getElementById("colorPalette").oninput = function () {
        paletteList[id].colorType = this.value
        if (this.value === "ordinal") {

            document.getElementById("colorPaletteDataRows").classList.remove("hidden");
            document.getElementById("colorPaletteVal").classList.add("hidden");

            let select = document.getElementById("colorPaletteKeys");
            select.classList.remove("hidden");
            let tkeys = Object.keys(dataset[0]) //TODO: Get all keys if they may vary from datarows

            select.innerHTML = ""
            for (let i = 0; i < tkeys.length; i++) {
                select.innerHTML += "<option value='" + tkeys[i] + "'>" + tkeys[i] + "</option>"
            }

            let cont = document.getElementById("colorPaletteDataRows")
            cont.innerHTML = ""

            let range = getRange(tkeys[0]);
            paletteList[id].colorKey = tkeys[0]
            paletteList[id].colorVals = {}
            for (let i = 0; i < range.length; i++) {
                paletteList[id].colorVals[range[i]] = "#000000"
                let tdiv = document.createElement("div");
                tdiv.innerHTML = "<div class='colorCell'>" + range[i] + "</div>" +
                    "<div class='colorCell'><input class='colorVal' key='" + range[i] + "' type='color'></div>"

                cont.appendChild(tdiv);

            }

            document.querySelectorAll(".colorVal").forEach(d =>
                d.oninput = function () {

                    let val = d.value
                    let key = d.getAttribute("key")

                    paletteList[id].colorVals[key] = val
                    updateMainCanvas()
                }
            )

        } else if (this.value === "default") {
            document.getElementById("colorPaletteDataRows").classList.add("hidden");
            document.getElementById("colorPaletteKeys").classList.add("hidden");
            document.getElementById("colorPaletteVal").classList.add("hidden");
        } else if (this.value === "uniform") {
            document.getElementById("colorPaletteDataRows").classList.add("hidden");
            document.getElementById("colorPaletteKeys").classList.add("hidden");
            document.getElementById("colorPaletteVal").classList.remove("hidden");

            paletteList[id].colorVal = "#000000"
        }

        updateMainCanvas()
    }

    document.getElementById("colorPaletteVal").oninput = function () {
        paletteList[id].colorVal = this.value
        updateMainCanvas()
    }

    document.getElementById("paletteDataKey").onchange = function () {
        setupOrdinal(this.value);

        updateMainCanvas()
    }

    document.getElementById("paletteType").onchange = function () {
        paletteList[id].type = this.value;

        if (this.value === "all") {
            document.querySelectorAll(".ordinalControl").forEach(d => d.classList.add("hidden"))
        } else if (this.value === "ordinal") {
            setupOrdinal()
        }

        updateMainCanvas()
    }

    document.getElementById("markScale").oninput = function () {
        const num = +this.value;
        let idx = paletteList[id].ordinalKeys[num]
        document.getElementById("markScaleValue").innerHTML = "" + paletteList[id].ordinalKeys[num]

        let scale = paletteList[id].ordinal

        if (!scale) {
            scale = {}
        }

        let can = document.getElementById("paletteCan");
        const cont = can.getContext("2d");

        cont.clearRect(0, 0, can.width, can.height)


        if (scale[idx]) {
            cont.drawImage(scale[idx], 0, 0, can.width, can.height);
        }

    }

    /*    document.getElementById("anchorY").onchange = function () {
            paletteList[id].anchorY = this.value;
            updateMainCanvas()
        }*/
    document.getElementById("rotate").onchange = function () {
        paletteList[id].rotate = this.value;
        updateMainCanvas()
    }
    document.getElementById("paletteSize").onchange = function () {
        paletteList[id].paletteSize = this.value;

        let type = this.value;
        console.log(type);

        if (type === "uniform") {

            document.getElementById("paletteEncode").classList.add("hidden");
            document.getElementById("paletteUniform").classList.remove("hidden");
            document.getElementById("encodeScale").classList.add("hidden");

        } else if (type === "linear") {
            document.getElementById("paletteEncode").classList.remove("hidden");
            document.getElementById("paletteUniform").classList.add("hidden");

            let select = document.getElementById("paletteDataEncode");
            let tkeys = Object.keys(dataset[0]) //TODO: Get all keys if they may vary from datarows

            select.innerHTML = ""
            for (let i = 0; i < tkeys.length; i++) {
                select.innerHTML += "<option value='" + tkeys[i] + "'>" + tkeys[i] + "</option>"
            }

            paletteList[id].sizeEncodeKey = tkeys[0]

            document.getElementById("encodeScale").classList.remove("hidden");

            if (paletteList[id].sizeScale) {
                if (paletteList[id].sizeScale[0]) {
                    document.getElementById("scaleMin").value = paletteList[id].sizeScale[0]
                }

                if (paletteList[id].sizeScale[1]) {
                    document.getElementById("scaleMax").value = paletteList[id].sizeScale[1]
                }

            }
            //todo: if available use paletteList as default
            document.getElementById("scaleMin").value = 0;
            document.getElementById("scaleMax").value = 100;
            //
            paletteList[id].sizeScale = [0, 100];

        }
        updateMainCanvas()
    }

    document.getElementById("paletteDataEncode").onchange = function () {

        paletteList[id].sizeEncodeKey = this.value
        updateMainCanvas()
    }


    document.getElementById("scaleMin").oninput = function () {
        if (!paletteList[id].sizeScale) {
            paletteList[id].sizeScale = [0, 100]
        }
        paletteList[id].sizeScale[0] = +this.value
        updateMainCanvas()
    }


    document.getElementById("scaleMax").oninput = function () {
        if (!paletteList[id].sizeScale) {
            paletteList[id].sizeScale = [0, 100]
        }
        paletteList[id].sizeScale[1] = +this.value

        console.log("update");

        updateMainCanvas()
    }

    document.getElementById("sizeVal").oninput = function () {
        paletteList[id].sizeVal = this.value;
        updateMainCanvas()

        document.getElementById("palSIze").innerHTML = this.value;

    }

}

async function json2PaletteData(json) {

    let key = json.name

    let res = {}
    for (const [key, value] of Object.entries(json.data)) {

        if (value.type !== "fake" && key !== "displaytype") {
            res[value.value] = await convertToCanvas(value.proto.canvas)

            // value.proto.canvas //TODO convert BASE64toCANVAS
        }

    }


    return {
        anchorX: "start",
        anchorY: "start",
        anchor: [0.5, 0.5],
        ordinalKey: key,
        paletteSize: "uniform",
        paletteType: "all",
        rotate: "none",
        sizeVal: "100",
        type: "ordinal",
        ordinal: res
    }


}