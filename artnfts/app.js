/* ArtOcean — client-side logic */
const CONFIG = {
  github: {
    owner: "artocean",
    repo: "artnfts",
    branch: "main",
    folder: "media"
  }
};

const SUPPORTED_EXT = [".png",".jpg",".jpeg",".gif",".mp4",".webm"];
const grid = document.getElementById('grid');
const emptyState = document.getElementById('emptyState');
const lightbox = document.getElementById('lightbox');
const lightboxInner = document.getElementById('lightboxInner');
const lightboxClose = document.getElementById('lightboxClose');
const settingsDialog = document.getElementById('settingsDialog');
const openSettings = document.getElementById('openSettings');
const yearEl = document.getElementById('year');
const openseaLink = document.getElementById('openseaLink');

// Contact buttons (with placeholder links)
const contactList = document.getElementById('contactList');
contactList.innerHTML = `
  <li><a href="https://opensea.io/artocean" target="_blank" rel="noopener">OpenSea</a></li>
  <li><a href="https://x.com/artocean" target="_blank" rel="noopener">Twitter / X</a></li>
  <li><a href="https://instagram.com/artocean" target="_blank" rel="noopener">Instagram</a></li>
`;

// Init
yearEl.textContent = new Date().getFullYear();

// Theme handling
const themeMode = document.getElementById('themeMode');
const applyTheme = (mode) => {
  if (mode === 'auto') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', mode);
  }
}
themeMode.addEventListener('change', () => {
  localStorage.setItem('artocean.theme', themeMode.value);
  applyTheme(themeMode.value);
});

// Background handling
const bgColorPicker = document.getElementById('bgColorPicker');
const bgGradient = document.getElementById('bgGradient');
const bgImageUrl = document.getElementById('bgImageUrl');
const applyBackground = document.getElementById('applyBackground');
const resetBackground = document.getElementById('resetBackground');

function setBackground({color, gradient, imageUrl}){
  const body = document.body;
  body.style.background = "";
  if (imageUrl) {
    body.style.backgroundImage = `url('${imageUrl}')`;
    body.style.backgroundSize = 'cover';
    body.style.backgroundAttachment = 'fixed';
    body.style.backgroundPosition = 'center';
  } else if (gradient) {
    body.style.background = gradient;
  } else if (color) {
    body.style.background = color;
  }
}
applyBackground.addEventListener('click', (e)=>{
  e.preventDefault();
  const value = { color: bgColorPicker.value, gradient: bgGradient.value || "", imageUrl: bgImageUrl.value || "" };
  localStorage.setItem('artocean.bg', JSON.stringify(value));
  setBackground(value);
});
resetBackground.addEventListener('click', (e)=>{
  e.preventDefault();
  localStorage.removeItem('artocean.bg');
  location.reload();
});

// OpenSea link update
function updateOpenSeaLink(){
  const slug = localStorage.getItem('artocean.opensea') || "";
  if (slug){
    openseaLink.href = `https://opensea.io/collection/${encodeURIComponent(slug)}`;
    openseaLink.textContent = "View on OpenSea";
  } else {
    openseaLink.href = "https://opensea.io/artocean";
    openseaLink.textContent = "OpenSea";
  }
}
updateOpenSeaLink();

// Lightbox
function openLightbox(node){
  lightboxInner.innerHTML = "";
  lightbox.showModal();
  lightboxInner.appendChild(node);
}
lightboxClose.addEventListener('click', ()=> lightbox.close());
lightbox.addEventListener('click', (e)=>{
  const rect = lightbox.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom){
    lightbox.close();
  }
});

// Settings dialog
openSettings.addEventListener('click', ()=> settingsDialog.showModal());

// Load saved prefs
(function loadPrefs(){
  themeMode.value = localStorage.getItem('artocean.theme') || 'auto';
  applyTheme(themeMode.value);
  const bg = localStorage.getItem('artocean.bg');
  if (bg){
    const o = JSON.parse(bg);
    bgColorPicker.value = o.color || '#0e1116';
    bgGradient.value = o.gradient || '';
    bgImageUrl.value = o.imageUrl || '';
    setBackground(o);
  }
  updateOpenSeaLink();
})();

// Fetch media from GitHub /media folder
async function loadMedia(){
  const {owner, repo, branch, folder} = CONFIG.github;
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${folder}?ref=${branch}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`GitHub API error ${res.status}`);
    const files = await res.json();
    const media = files
      .filter(f => f.type === "file")
      .filter(f => SUPPORTED_EXT.some(ext => f.name.toLowerCase().endsWith(ext)));
    if (!media.length){ emptyState.classList.remove('hidden'); return; }
    for (const f of media){
      const card = renderCard(f);
      grid.appendChild(card);
    }
  } catch (err){
    console.error(err);
    emptyState.classList.remove('hidden');
  }
}

function renderCard(file){
  const isVideo = file.name.toLowerCase().endsWith(".mp4") || file.name.toLowerCase().endsWith(".webm");
  const card = document.createElement('article');
  card.className = "card";

  const media = document.createElement('div');
  media.className = "media";

  if (isVideo){
    const v = document.createElement('video');
    v.src = file.download_url;
    v.controls = true;
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    media.appendChild(v);
    v.addEventListener('click', ()=>{
      const big = document.createElement('video');
      big.src = file.download_url;
      big.controls = true;
      big.autoplay = true;
      big.loop = true;
      big.playsInline = true;
      openLightbox(big);
    });
  } else {
    const img = document.createElement('img');
    img.alt = file.name;
    img.loading = "lazy";
    img.src = file.download_url;
    media.appendChild(img);
    img.addEventListener('click', ()=>{
      const big = document.createElement('img');
      big.src = file.download_url;
      big.alt = file.name;
      openLightbox(big);
    });
  }

  const meta = document.createElement('div');
  meta.className = "meta";
  const title = document.createElement('div');
  title.className = "title";
  title.textContent = prettyName(file.name);
  const pill = document.createElement('span');
  pill.className = "pill";
  pill.textContent = isVideo ? "Video" : "Image";
  meta.appendChild(title);
  meta.appendChild(pill);

  card.appendChild(media);
  card.appendChild(meta);
  return card;
}

function prettyName(filename){
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

loadMedia();
