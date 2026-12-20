const canvas = document.querySelector('#mainscreen canvas');
const playbut = document.querySelector('#play');
const bgbut = document.querySelector('#bg');
const charbut = document.querySelector('#char');
const framesdiv = document.querySelector('#frames');
const stopbut = document.querySelector('#stop')
const FPS      = 12;
const END = 1;
const Koefficent = END*100 / FPS;
const STEPS = END / 100 * Koefficent;
const LENGTH = 0.5; // seconds
const FRAMES   = LENGTH * FPS;
const ALLFRAMES = [];

class Character {
    constructor(pos, scale, rot, img) {
        this.scalex = scale[0];
        this.scaley = scale[1];
        this.posx = pos[0];
        this.posy = pos[1];
        this.px = pos[2];
        this.py = pos[3];
        this.rotation = rot;
        this.img = img;
    }
}
const ctx = canvas.getContext('2d', {willReadFrequently: true});
import { GIFEncoder, quantize, applyPalette } from 'https://unpkg.com/gifenc';
const imgchar = new Image(); // image must be 300x300;
const imgbg = new Image(); // image must be 500x500;
const imghat = new Image();

const charoffset = {x: 0, y: 0, scale: 1};
const hatoffset = {x: 0, y: 70, scale: 1};

function easeInExpo(x) {
return  x * x * x;
}
const pingPong = (easing) => (t) => {
  const mirroredT = t < 0.5 ? t * 2 : (1 - t) * 2;
  return easing(mirroredT);
};

const init = async (bgpng, charpng) => {

    bgpng ??= '/animation/content/bgexample.png';
    charpng ??= '/animation/content/example.png';
    imgbg.src = bgpng instanceof File ? URL.createObjectURL(bgpng) : bgpng;
    imghat.src = '/animation/content/hat.png';
    imgchar.src = charpng instanceof File ? URL.createObjectURL(charpng) : charpng;
    async function load(images) {
        const promises = images.map(img => {
            if (img.complete && img.naturalWidth !== 0) {
            return Promise.resolve();
            }
            
            return new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            });
        });
        await Promise.all(promises);
    }

    await load([imgbg, imghat, imgchar]);

    const char = new Character([100,150],[1,1],0,imgchar);
    const hat = new Character([190,70],[1,1],0,imghat);

    function draw() {
        ctx.clearRect(0,0,500,500);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0,0,500,500);
        ctx.drawImage(imgbg, 0, 0, 500, 500); // bg
        ctx.drawImage(char.img, char.posx + charoffset.x, char.posy - charoffset.y, 300*char.scalex * charoffset.scale, 300*char.scaley * charoffset.scale);
        ctx.save();
        ctx.translate(hat.posx + 50, hat.posy + 50);
        ctx.rotate(hat.rotation);
        ctx.drawImage(hat.img, -hat.scalex*50 + hatoffset.x, -hat.scaley*50 - hatoffset.y, 100 * hatoffset.scale, 100 * hatoffset.scale);
        ctx.restore();
    }
    let easepingpong = pingPong(easeInExpo);
    function anim(x) {
        let processedSTEP = easepingpong(x / (END * LENGTH));
        hat.rotation = (Math.sin(x*FRAMES)*x*10 * Math.PI) / 180;
        char.scalex = (processedSTEP * 0.3) + 1;
        char.scaley = 1 - (processedSTEP * 0.3);
        char.posx = (processedSTEP * -45 * charoffset.scale) + 100;
        char.posy = (processedSTEP * 150) + 100;
        hat.posy = char.posy * 1.1;
        x < END*LENGTH ? x += STEPS : x = 0; // loop
        draw()
    }
    return [anim, draw, char, hat]; //animation
}
(async () => {
    let interval;
    // functions //
    function play() {
        clearInterval(interval);
        let a = 0;
        interval = setInterval(() => {
            if (!ALLFRAMES.length) return;
            ctx.putImageData(ALLFRAMES[a], 0, 0);
            a = (a + 1) % ALLFRAMES.length;
        }, 1000 / FPS);
        
    }
    async function download() {
        const gif = GIFEncoder();
        const delay = Math.round(1000 / FPS);

        for (const frame of ALLFRAMES) {
            const { data, width, height } = frame;
            const palette = quantize(data, 256);
            const index = applyPalette(data, palette);
            gif.writeFrame(index, width, height, {
                palette,
                delay,
                repeat: 0,
                dispose: 2
            });
        }

        gif.finish();

        const blob = new Blob([gif.bytes()], { type: 'image/gif' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'yourGIF(thespart.ru).gif';
        link.click();
        URL.revokeObjectURL(link.href);
    }

    function stop() {
        clearInterval(interval);
    }
    function reset() {
        clearInterval(interval);
            if (ALLFRAMES.length > 0) {
        ctx.putImageData(ALLFRAMES[0], 0, 0);
    }
    }

    let renderallowed = true;
    let [draw, char, hat] = await render();
    async function render() {
        if (!renderallowed) return;
        renderallowed = false; 
        console.log('RENDER PROCEED');
        ALLFRAMES.length = 0;
        const bgbutfiles = bgbut.files?.[0];
        const charbutfiles = charbut.files?.[0];
        const [anim, draw, char, hat] = await init(bgbutfiles, charbutfiles);
        console.log('RENDERED');
        // render all frames and save them
        for (let i = 0; i<FRAMES; i++) {
            const x = (i / FRAMES) * (END * LENGTH);
            anim(x);
            ALLFRAMES.push(ctx.getImageData(0,0,canvas.width, canvas.height));
        }
        anim(0);
        return [draw, char, hat];
    }
    ////------------------------------
    // holy events //

    playbut.addEventListener('click', async () => {
        const newDraw = await render()[0];
        if (newDraw) draw = newDraw;
        play();
    })
    stopbut.addEventListener('click', () => {
        reset();
    })

    bgbut.onchange = async () => {
        renderallowed = true;
        reset();
        await render();
    }
    charbut.onchange = async () => {
        renderallowed = true;
        reset();
        const newDraw = await render()[0];
        if (newDraw) draw = newDraw;
    }
    let holding = null;

    function getMousePos(event) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }

    function isPointInside(px, py, x, y, w, h) {
        return px >= x && px <= x + w && py >= y && py <= y + h;
    }

    canvas.addEventListener('pointerdown', (event) => {
        const pos = getMousePos(event);

        const hatW = 100 * hatoffset.scale;
        const hatH = 100 * hatoffset.scale;
        const hatX = hat.posx + hatoffset.x;
        const hatY = hat.posy - hatoffset.y;

        const charW = 300 * char.scalex * charoffset.scale;
        const charH = 300 * char.scaley * charoffset.scale;
        const charX = char.posx + charoffset.x;
        const charY = char.posy - charoffset.y;

        if (isPointInside(pos.x, pos.y, hatX, hatY, hatW, hatH)) {
            holding = 'hat';
        } else if (isPointInside(pos.x, pos.y, charX, charY, charW, charH)) {
            holding = 'char';
        }
    });

    canvas.addEventListener('pointermove', (event) => {
        if (!holding) return;
        renderallowed = true;
        reset();

        const pos = getMousePos(event);

        if (holding === 'hat') {
            const hatW = 100 * hatoffset.scale;
            const hatH = 100 * hatoffset.scale;
            hatoffset.x = (pos.x - hatW / 2) - hat.posx;
            hatoffset.y = hat.posy - (pos.y - hatH / 2);
        } else if (holding === 'char') {
            const charW = 300 * char.scalex * charoffset.scale;
            const charH = 300 * char.scaley * charoffset.scale;
            charoffset.x = (pos.x - charW / 2) - char.posx;
            charoffset.y = char.posy - (pos.y - charH / 2);
        }

        draw();
    });

    canvas.addEventListener('pointerup', () => {
        holding = null;
    });
    document.querySelector('#download').addEventListener('click', () => {
        download();
    })
    document.querySelector('#scalechar').addEventListener('input', () => {
        renderallowed = true;
        reset();
        charoffset.scale = Number(document.querySelector('#scalechar').value);
        draw();
    })
    document.querySelector('#scalehat').addEventListener('input', () => {
        renderallowed = true;
        reset();
        hatoffset.scale = Number(document.querySelector('#scalehat').value);
        draw();
    })
    document.querySelector('#chardx').addEventListener('input', () => {
        renderallowed = true;
        reset();
        charoffset.x = Number(document.querySelector('#chardx').value)
        draw();
    })
    document.querySelector('#chardy').addEventListener('input', () => {
        renderallowed = true;
        reset();
        charoffset.y = Number(document.querySelector('#chardy').value)
        draw();
    })
    document.querySelector('#hatdx').addEventListener('input', () => {
        renderallowed = true;
        reset();
        hatoffset.x = Number(document.querySelector('#hatdx').value)
        draw();
    })
    document.querySelector('#hatdy').addEventListener('input', () => {
        renderallowed = true;
        reset();
        hatoffset.y = Number(document.querySelector('#hatdy').value)
        draw();
    })
    ////------------------------------
})()