function loadEdit(type, title, paletteData) {

    document.getElementById("strokeView").classList.add("hidden");
    document.getElementById("paletteView").classList.remove("hidden");

    document.getElementById("paletteTitle").innerHTML = title;

    let container = document.getElementById("paletteControls")


    let specControls = document.createElement("div");

    //todo:
    // - change min and max of ordinal scales
    // - change anchors settings
    // -

    specControls.innerHTML = " <input id='OrdinalRange' value='0' type='range' min='0' max='10'> " +
        " <select id='anchorX'>" +
        "<option value='start'> start </option>" +
        "<option value='middle'> middle </option>" +
        "<option value='end'> end </option>" +
        "</select>" +

        " <select id='anchorY'>" +
        "<option value='start'> start </option>" +
        "<option value='middle'> middle </option>" +
        "<option value='end'> end </option>" +
        "</select>";

    container.append(specControls);

    let can = document.getElementById("paletteCan")

    can.setAttribute("value", title)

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