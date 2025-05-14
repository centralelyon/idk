let opencv = null

async function onOpenCvReady(e) {
    opencv = await cv
    // console.log(t);
}

function toColor(canvas, r, g, b, threshold) {

    let src = opencv.imread(canvas);
    let temp2 = opencv.Mat.ones(src.rows, src.cols, opencv.CV_8UC3);

    let res = document.createElement("canvas")
    res.width = canvas.width
    res.height = canvas.height


    let color = new opencv.Scalar(r, g, b, 255)
    let white = new opencv.Scalar(255, 255, 255, 255)


    temp2.setTo(white)

    let lower = [10, 10, 10, 255]
    let higher = [threshold, threshold, threshold, threshold]

    opencv.cvtColor(src, src, opencv.COLOR_RGBA2RGB, 3);
    opencv.cvtColor(src, src, opencv.COLOR_RGB2GRAY, 3);


    let low = new opencv.Mat(src.rows, src.cols, src.type(), lower);
    let high = new opencv.Mat(src.rows, src.cols, src.type(), higher);

    opencv.inRange(src, low, high, src);

    opencv.cvtColor(temp2, temp2, opencv.COLOR_RGB2RGBA, 4);
    temp2.setTo(color, src)

    opencv.imshow(res, temp2);

    src.delete();
    temp2.delete();


    return res
}