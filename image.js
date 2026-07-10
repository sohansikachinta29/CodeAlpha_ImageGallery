// ---------- Data ----------
const photos = [
  { seed:"nat1",  cat:"Nature",       title:"Fog Over the Ridge",     size:"tall" },
  { seed:"urb1",  cat:"Urban",        title:"Concrete & Light",       size:"wide" },
  { seed:"por1",  cat:"Portrait",     title:"Quiet Study",            size:"" },
  { seed:"abs1",  cat:"Abstract",     title:"Split Grain",            size:"" },
  { seed:"nat2",  cat:"Nature",       title:"River Bend",             size:"" },
  { seed:"urb2",  cat:"Urban",        title:"Stairwell No.3",         size:"tall" },
  { seed:"por2",  cat:"Portrait",     title:"Half Light",             size:"" },
  { seed:"abs2",  cat:"Abstract",     title:"Rust & Rule Lines",      size:"wide" },
  { seed:"nat3",  cat:"Nature",       title:"Low Tide",               size:"" },
  { seed:"urb3",  cat:"Urban",        title:"Night Market",           size:"" },
  { seed:"por3",  cat:"Portrait",     title:"Workshop Hands",         size:"tall" },
  { seed:"abs3",  cat:"Abstract",     title:"Shadow Study",           size:"" },
  { seed:"nat4",  cat:"Nature",       title:"Windbent Pine",          size:"" },
  { seed:"urb4",  cat:"Urban",        title:"Overpass",               size:"wide" },
  { seed:"por4",  cat:"Portrait",     title:"Between Takes",          size:"" },
  { seed:"abs4",  cat:"Abstract",     title:"Warm Static",            size:"" },
  { seed:"nat5",  cat:"Nature",       title:"First Frost",            size:"tall" },
  { seed:"urb5",  cat:"Urban",        title:"Corner Store",           size:"" },
  { seed:"por5",  cat:"Portrait",     title:"Backlit",                size:"" },
  { seed:"abs5",  cat:"Abstract",     title:"Folded Paper",           size:"wide" },
].map((p, i) => ({
  ...p,
  id: i,
  num: String(i + 1).padStart(2, "0"),
  url: `https://picsum.photos/seed/${p.seed}/900/900`
}));

const categories = ["All", ...Array.from(new Set(photos.map(p => p.cat)))];
let activeCat = "All";
let currentIndex = 0;

const galleryEl = document.getElementById("gallery");
const filtersEl = document.getElementById("filters");
const emptyEl = document.getElementById("emptyState");
const countLabel = document.getElementById("countLabel");

// ---------- Render filters ----------
function renderFilters(){
  filtersEl.innerHTML = categories.map(cat => {
    const count = cat === "All" ? photos.length : photos.filter(p => p.cat === cat).length;
    return `<button class="filter-btn ${cat === activeCat ? 'active' : ''}" data-cat="${cat}">
      ${cat}<span class="filter-count">${count}</span>
    </button>`;
  }).join("");

  filtersEl.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat;
      renderFilters();
      renderGallery();
    });
  });
}

// ---------- Render gallery ----------
function visiblePhotos(){
  return activeCat === "All" ? photos : photos.filter(p => p.cat === activeCat);
}

function renderGallery(){
  const list = visiblePhotos();
  emptyEl.classList.toggle("show", list.length === 0);
  countLabel.textContent = `${list.length} frame${list.length === 1 ? "" : "s"}`;

  galleryEl.innerHTML = list.map((p, i) => `
    <figure class="card ${p.size}" data-id="${p.id}" style="animation-delay:${i * 0.03}s">
      <img src="${p.url}" alt="${p.title}" loading="lazy">
      <figcaption class="plate">
        <p class="num">${p.num} / ${String(photos.length).padStart(2,"0")}</p>
        <p class="title">${p.title}</p>
        <p class="cat">${p.cat}</p>
      </figcaption>
    </figure>
  `).join("");

  galleryEl.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", () => {
      const id = Number(card.dataset.id);
      openLightbox(id);
    });
  });
}

// ---------- Lightbox ----------
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbTitle = document.getElementById("lbTitle");
const lbCat = document.getElementById("lbCat");
const lbNum = document.getElementById("lbNum");
const lbIndex = document.getElementById("lbIndex");

function currentSet(){
  // navigation stays within the currently filtered set
  return visiblePhotos();
}

function openLightbox(id){
  const set = currentSet();
  currentIndex = set.findIndex(p => p.id === id);
  updateLightbox();
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}

function updateLightbox(){
  const set = currentSet();
  const p = set[currentIndex];
  lbImg.src = p.url;
  lbImg.alt = p.title;
  lbTitle.textContent = p.title;
  lbCat.textContent = p.cat;
  lbNum.textContent = `Plate ${p.num}`;
  lbIndex.textContent = `${String(currentIndex + 1).padStart(2,"0")} / ${String(set.length).padStart(2,"0")}`;
}

function closeLightbox(){
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}

function step(dir){
  const set = currentSet();
  currentIndex = (currentIndex + dir + set.length) % set.length;
  updateLightbox();
}

document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lbPrev").addEventListener("click", () => step(-1));
document.getElementById("lbNext").addEventListener("click", () => step(1));

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});

// basic touch swipe support
let touchStartX = null;
lightbox.addEventListener("touchstart", e => touchStartX = e.touches[0].clientX);
lightbox.addEventListener("touchend", e => {
  if (touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 40) step(dx > 0 ? -1 : 1);
  touchStartX = null;
});

// ---------- Init ----------
renderFilters();
renderGallery();
