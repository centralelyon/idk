function get_orr(p1, p2) {
    let a = (Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180) / Math.PI;
    // a += 90;
    return a;
}


function euclidian_dist(a, b) {
    let sum = 0;

    for (let n = 0; n < a.length; n++) {
        sum += Math.pow(a[n] - b[n], 2)
    }
    return Math.sqrt(sum)
}

function fakeFile(name) {
    document.getElementById(name).click()
}


function isCanvasBlank(canvas) {
    const context = canvas.getContext('2d');

    const pixelBuffer = new Uint32Array(
        context.getImageData(0, 0, canvas.width, canvas.height).data.buffer
    );

    return !pixelBuffer.some(color => color !== 0);
}

function cloneCanvas(canvas) {

    let nCan = document.createElement('canvas');

    let cont = nCan.getContext('2d');

    nCan.width = canvas.width;
    nCan.height = canvas.height;

    cont.drawImage(canvas, 0, 0, canvas.width, canvas.height);
    return nCan;
}


function rotateAndPaintImage(context, image, angleInRad, positionX, positionY, axisX, axisY) {
    context.translate(positionX, positionY);
    context.rotate(angleInRad);
    context.drawImage(image, -axisX, -axisY);
    context.rotate(-angleInRad);
    context.translate(-positionX, -positionY);
}


async function convertToCanvas(url) {
    const can = document.createElement('canvas');
    const cont = can.getContext('2d');
    const img = new Image;

    await new Promise(r => img.onload = r, img.src = url);

    can.width = img.naturalWidth;
    can.height = img.naturalHeight;
    cont.drawImage(img, 0, 0);

    return can
}


function getKeys(dataset) {
    let res = new Set
    for (let i = 0; i < dataset.length; i++) {
        let tkeys = Object.keys(dataset[i])

        for (let j = 0; j < tkeys.length; j++) {
            res.add(tkeys[j]);
        }
    }
    return Array.from(res);
}

function download(content, fileName, contentType) {
    const a = document.createElement("a");
    const file = new Blob([content], {type: contentType});
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a)
}


function hexToRgb(hex) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}