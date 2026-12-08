const pickdiv = document.querySelector("#pick ul");
const timediv = document.querySelector('#pick h2');

const now = new Date();

const cardsbefore = JSON.parse(localStorage.getItem('cards'));
let cardsforalltime = localStorage.getItem('day')?.split(';')[2] ?? undefined;
let taps = localStorage.getItem('day')?.split(';')[1] ?? 0;
let day = localStorage.getItem('day')?.split(';')[0] ?? 8; // 8 это если чувак никогда
//                                                                до этого не брал
function calculateChances(cards, sum) {
    const chances = {};
    for (const i in cards) {
        console.log(i + " = " + Math.ceil(10000*cards[i]/sum)/100 + "%")
    }
}
function countCards(cards) {
    let countedCards;
    let sum = 0;
    // if user havent ever picked cards
    if (cardsforalltime === undefined) {
        countedCards = {};
        for (const i of RarityList) {
            countedCards[i.t] = 0;
        }
    } else {
        countedCards = JSON.parse(cardsforalltime);
    }
    const cardsfortoday = [];
    for (let i in cards) {
        cardsfortoday.push(cards[i].rarity.t);
    }
    for (const i of cardsfortoday) {
        countedCards[i] = countedCards[i] ? countedCards[i] + 1 : 1;
    }
    for (const i in countedCards) {
        sum += countedCards[i];
    }
    cardsforalltime = JSON.stringify(countedCards);
    calculateChances(countedCards, sum);
    return countedCards;
}
const formateTime = (h, m, s) => {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
const targetDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23, 59, 59, 999
  );
const countdown = setInterval(() => {
  const right = new Date().getTime();
  const distance = targetDate - right;
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  timediv.textContent = formateTime(hours, minutes, seconds);

  if (distance < 0) {
    clearInterval(countdown);
    timediv.textContent = "cards available. refresh page";
  }
}, 1000);


class Card {
    constructor(element, rarity) {
        this.element = element;
        this.rarity = rarity;
    }
}
// r[i] = n[i+1].r - n[i].r | r[i] ACTUAL rarity
// 1 = 1 - 0.8 = 0.2
// 2 = 0.8 - 0.7 = 0.1
// 3 = 0.7 - 0.6 = 0.1
// 4 = 0.6 - 0.5 = 0.1
// 5 = 0.5 - 0.4 = 0.1
// 6 = 0.4 - 0.3 = 0.1
// 7 = 0.3 - 0 = 0.3
const RarityList = [
    {t: 'zombe', d: "he dislikes disco", s: '/content/1.webp', r: 0.7, c: '#718f65'},
    {t: 'roget', d: 'smile', s: '/content/7.webp', r: 0.5, c: '#6799c2'},
    {t: 'big rock', d: "socalled 'mountain'", s: '/content/2.webp', r: 0.2, c: '#65868f'},
    {t: 'box', d: "literally box, but with face. ok", s: '/content/3.webp', r: 0.08, c: '#8f6565'},
    {t: 'deamond', d: "sick", s: '/content/4.webp', r: 0.04, c: '#4d1c57'},
    {t: 'think', d: "inspired by madness combat", s: '/content/5.webp', r: 0.002, c: '#e3e3e3'},
    {t: 'malevich', d:"inspirational", s: '/content/6.webp', r: 0, c: '#101010'},
]
function loadbefore() {
    for (let i=0; i<6; i++) {
        const rarity = cardsbefore[i].rarity;
        const car = new Card(createCard(), rarity.r);
        car.element.style = `background: ${rarity.c}`;
        car.element.querySelector('img').src = rarity.s;
        car.element.querySelector('p').textContent = rarity.t;
        car.element.querySelector('p').style.color = rarity.c;
    }
}
const cards = {};
function init() {
    for (let i=0; i<6; i++) {
        const rarity = applyRarity();
        const car = new Card(createCard(), rarity);
        car.element.style.display = 'none'
        cards[i] = car;
        setTimeout(() => {
            car.element.style.display = 'block'
            car.element.style = `background: ${rarity.c}`;
            car.element.querySelector('img').src = rarity.s;
            car.element.querySelector('p').textContent = rarity.t;
            car.element.querySelector('p').style.color = rarity.c;
            car.element.classList.add('animateAppearance');
            setTimeout(() => {
                car.element.classList.remove('animateAppearance');
            }, 500);
        }, i*200);
    }
    console.log(countCards(cards));
    return cards;
}
function applyRarity() {
    let bet = Math.random();
    for (let i=0; i<RarityList.length; i++) {
        if (bet < RarityList[i].r) {
            continue;
        } else {
            return RarityList[i];
        }
    }
}
function createCard() {
    const wrap = document.createElement('div');
    const el = document.createElement('div');
    wrap.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = e.clientX - rect.left; 
        const y = e.clientY - rect.top;  
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = -((y - centerY) / centerY) * 30; 
        const rotateY = ((x - centerX) / centerX) * 30;
        
        el.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.2)`;
        el.style.filter = `brightness(${50 + (200 - x - y)/2}%)`;
    });

    wrap.addEventListener('mouseleave', () => {
        el.style.zIndex = '1';
        el.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
        el.style.filter = `brightness(100%)`;
        el.style.transition = 'transform 0.5s ease';
        
    });

    wrap.addEventListener('mouseenter', () => {
        el.style.transition = 'none'; 
        el.style.zIndex = '99';
    });

    const imgel = document.createElement('img');
    imgel.width = 85;
    imgel.height = 85;
    const text = document.createElement('p');
    wrap.appendChild(el);
    el.appendChild(imgel);
    el.appendChild(text);
    pickdiv.appendChild(wrap);
    return el;
}
console.log(`this is your ${taps}# pick!`)
if (day != now.getDay()) {
    clearInterval(countdown);
    timediv.textContent = "cards available";
    document.querySelector('#pick button').addEventListener('click', () => {
        taps++;
        localStorage.setItem('cards', JSON.stringify(init()));
        localStorage.setItem('day', `${now.getDay()};${taps};${cardsforalltime}`);
        document.querySelector('#pick button').style.display = 'none';
    })

} else {
    loadbefore();
    document.querySelector('#pick button').style.display = 'none';
}