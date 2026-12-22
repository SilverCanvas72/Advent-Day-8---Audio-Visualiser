const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const musicInput = document.getElementById("musicInput");


file.onchange = () => {
    if (!file.isDefaultNamespace.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
};

let audioCtx;
let analyzer;
let data;


audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 128;
        // analyzer.smoothingTimeConstant = 0.6;

        data = new Uint8Array(analyzer.frequencyBinCount);

        draw();
    }

    audioCtx.resume();
};


function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0,0, canvas.clientWidth, canvas.height);

    const barWidth = canvas.width / data.length;

    let total = 0;

    for (let i = 0; i < data.length; i++) {
        const height = data[i];
        total += height;

        ctx.fillStyle = `hsl(${height + 100}, 80%, 60%)`;    

        ctx.fillRect(
            i*barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        );
    }

    const average = total / data.length;
    document.body.style.backgroundColor = `hsl(${average + 100}, 40%, 40%)`
    canvas.style.borderColor = `hsl(${average + 100}, 80%, 60%)`
    musicInput.style.borderColor = `hsl(${average + 100}, 80%, 60%)`

    requestAnimationFrame(draw);
}