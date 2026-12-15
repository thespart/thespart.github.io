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

    bgpng ??= '/animation/content/favicongif.png';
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
    return [anim, draw]; //animation
}
(async () => {
    let draw = await render();
    console.log(draw);
    let interval;
    // functions //
    function play() {
        clearInterval(interval);
        let a = 0;
        interval = setInterval(() => {
            if (!ALLFRAMES.length) return;
            ctx.putImageData(ALLFRAMES[a], 0, 0);
            a = (a + 1) % ALLFRAMES.length;
            console.log(a);
        }, 1000 / FPS);
        
    }
    function stop() {
        clearInterval(interval);
    }
    function reset() {
        clearInterval(interval);
        ctx.putImageData(ALLFRAMES[0], 0,0);
    }
    async function render() {
        ALLFRAMES.length = 0;
        const bgbutfiles = bgbut.files?.[0];
        const charbutfiles = charbut.files?.[0];
        const [anim, draw] = await init(bgbutfiles, charbutfiles);
        // render all frames and save them
        for (let x=0; x<END*LENGTH; x += STEPS) {
            anim(x);
            ALLFRAMES.push(ctx.getImageData(0,0,canvas.width, canvas.height));
        }
        anim(0);
        return draw;
    }
    ////------------------------------

    // holy events //
    playbut.addEventListener('click', async () => {
        await render();
        play()
    })
    stopbut.addEventListener('click', () => {
        reset();
    })

    document.querySelector('#scalechar').addEventListener('input', () => {
        reset();
        charoffset.scale = Number(document.querySelector('#scalechar').value);
        draw();
    })
    document.querySelector('#scalehat').addEventListener('input', () => {
        reset();
        hatoffset.scale = Number(document.querySelector('#scalehat').value);
        draw();
    })
    document.querySelector('#chardx').addEventListener('input', () => {
        reset();
        charoffset.x = Number(document.querySelector('#chardx').value)
        draw();
    })
    document.querySelector('#chardy').addEventListener('input', () => {
        reset();
        charoffset.y = Number(document.querySelector('#chardy').value)
        draw();
    })
    document.querySelector('#hatdx').addEventListener('input', () => {
        reset();
        hatoffset.x = Number(document.querySelector('#hatdx').value)
        draw();
    })
    document.querySelector('#hatdy').addEventListener('input', () => {
        reset();
        hatoffset.y = Number(document.querySelector('#hatdy').value)
        draw();
    })

    ////------------------------------
})()