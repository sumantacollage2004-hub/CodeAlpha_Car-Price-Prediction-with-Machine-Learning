// ── SCROLL REVEAL ──
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


// ── CODE TABS ──
document.querySelectorAll('.code-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.code-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.code-body').forEach(b => b.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(target).classList.add('active');
  });
});


// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerHTML = `<span>✓</span> ${msg}`;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}


// ── DATASET DOWNLOAD ──
const CSV_DATA = generateCSV();

function generateCSV() {
  const headers = ["Car_ID","Brand","Year","Horsepower_HP","Mileage_kmpl","Engine_CC",
    "Doors","Seats","Fuel_Type","Transmission","Body_Type","KM_Driven","Brand_Goodwill","Price_INR"];
  
  const brands = ["Toyota","Honda","Ford","BMW","Mercedes","Audi","Hyundai","Chevrolet",
    "Volkswagen","Nissan","Kia","Mazda","Subaru","Lexus","Jeep"];
  const fuel = ["Petrol","Diesel","Electric","Hybrid"];
  const trans = ["Manual","Automatic","CVT","DCT"];
  const body  = ["Sedan","SUV","Hatchback","Coupe","Truck","Convertible","Minivan"];
  const goodwill = {Toyota:9.1,Honda:8.8,Ford:7.9,BMW:9.3,Mercedes:9.5,Audi:9.2,
    Hyundai:7.5,Chevrolet:7.8,Volkswagen:8.5,Nissan:7.6,Kia:7.2,Mazda:8.1,Subaru:8.0,Lexus:9.0,Jeep:7.7};

  // seeded random
  let seed = 42;
  function rng() { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed >>> 0) / 0xffffffff; }
  function ri(min,max) { return Math.floor(rng()*(max-min+1))+min; }
  function rf(min,max,dp=1) { return parseFloat((rng()*(max-min)+min).toFixed(dp)); }
  function pick(arr) { return arr[ri(0,arr.length-1)]; }

  const rows = [headers.join(',')];
  for (let i = 1; i <= 1000; i++) {
    const brand  = pick(brands);
    const year   = ri(2005, 2024);
    const hp     = ri(60, 600);
    const mpg    = rf(8, 35);
    const cc     = ri(800, 5000);
    const doors  = pick([2,4,5]);
    const seats  = pick([2,4,5,7,8]);
    const f      = pick(fuel);
    const t      = pick(trans);
    const b      = pick(body);
    const km     = ri(0, 250000);
    const bg     = goodwill[brand];
    const age    = 2024 - year;
    const base   = (hp * 150) + (bg * 3000) + (mpg * 500) + (cc * 2);
    const depr   = Math.exp(-0.07 * age);
    const pen    = Math.max(0, (km - 50000) * 0.05);
    const bonus  = (f === "Electric" || f === "Hybrid") ? 5000 : 0;
    const noise  = 0.85 + rng() * 0.30;
    const price  = Math.max(50000, Math.round((base * depr - pen + bonus) * noise));
    rows.push([i, brand, year, hp, mpg, cc, doors, seats, f, t, b, km, bg, price].join(','));
  }
  return rows.join('\r\n');
}

function downloadCSV() {
  const blob = new Blob([CSV_DATA], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'car_price_dataset.csv'; a.click();
  URL.revokeObjectURL(url);
  showToast('Dataset downloaded — 1,000 rows, 14 features');
}

function downloadJSON() {
  const lines  = CSV_DATA.split('\r\n');
  const keys   = lines[0].split(',');
  const records = lines.slice(1).filter(Boolean).map(line => {
    const vals = line.split(',');
    const obj  = {};
    keys.forEach((k, i) => {
      const v = vals[i];
      obj[k]  = isNaN(v) ? v : Number(v);
    });
    return obj;
  });
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'car_price_dataset.json'; a.click();
  URL.revokeObjectURL(url);
  showToast('JSON dataset downloaded successfully');
}


// ── PREVIEW TABLE ──
(function buildPreview() {
  const lines = CSV_DATA.split('\r\n');
  const heads = lines[0].split(',');
  const tbody = document.getElementById('preview-body');
  if (!tbody) return;

  for (let r = 1; r <= 8; r++) {
    const cols = lines[r].split(',');
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="row-num">${r}</td>` +
      cols.map(v => `<td>${v}</td>`).join('');
    tbody.appendChild(tr);
  }

  const thead = document.getElementById('preview-head');
  thead.innerHTML = '<th>#</th>' + heads.map(h => `<th>${h}</th>`).join('');
})();


// ── COUNTER ANIMATION ──
(function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const end = parseInt(el.dataset.count);
      let cur   = 0;
      const step = Math.ceil(end / 60);
      const timer = setInterval(() => {
        cur = Math.min(cur + step, end);
        el.textContent = cur.toLocaleString();
        if (cur >= end) clearInterval(timer);
      }, 16);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obs.observe(c));
})();


// ── LIVE CLOCK IN HERO ──
(function clock() {
  const el = document.getElementById('live-time');
  if (!el) return;
  function update() {
    el.textContent = new Date().toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  }
  update();
  setInterval(update, 1000);
})();
