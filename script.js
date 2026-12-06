

const GEOJSON_URL =
  "https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson";

const NO_ANIMAL_COLOR = "#2b303b";


const regionByCode = {};
REGIONS.forEach(r => r.countries.forEach(code => (regionByCode[code] = r)));
const fallbackRegions = {
  Africa: { id:"afrique-autres", region:"Autres régions d’Afrique", animal:"Léopard", latin:"Panthera pardus", emoji:"🐆", color:"#b58b55", view:{lat:0,lng:20,altitude:2.2}, sound:"sounds/leopard.mp3", habitat:"Forêts, savanes et montagnes", diet:"Carnivore", status:"Variable selon les populations", description:"Le léopard est un grand félin discret et adaptable. Son pelage tacheté lui permet de se camoufler dans des milieux très différents. Excellent grimpeur, il peut hisser ses proies dans les arbres.", fact:"Chaque léopard possède un motif de rosettes qui lui est propre." },
  Asia: { id:"asie-autres", region:"Autres régions d’Asie", animal:"Éléphant d’Asie", latin:"Elephas maximus", emoji:"🐘", color:"#8a9b68", view:{lat:30,lng:90,altitude:2.2}, sound:"sounds/asian-elephant.mp3", habitat:"Forêts tropicales et prairies", diet:"Herbivore", status:"En danger", description:"L’éléphant d’Asie est un grand mammifère social doté d’une trompe très habile. Il vit en groupes familiaux et joue un rôle important dans la dispersion des graines.", fact:"La trompe de l’éléphant contient des dizaines de milliers de muscles." },
  Europe: { id:"europe-autres", region:"Autres régions d’Europe", animal:"Renard roux", latin:"Vulpes vulpes", emoji:"🦊", color:"#c47b45", view:{lat:54,lng:15,altitude:2.2}, sound:"sounds/fox.mp3", habitat:"Forêts, campagnes et villes", diet:"Omnivore", status:"Préoccupation mineure", description:"Le renard roux est un canidé très adaptable qui vit dans les campagnes comme dans les villes. Il chasse de petits animaux et mange aussi des fruits.", fact:"Son ouïe fine l’aide à repérer des proies sous la neige." },
  "North America": { id:"amerique-nord-autres", region:"Autres régions d’Amérique du Nord", animal:"Ours noir", latin:"Ursus americanus", emoji:"🐻", color:"#65758b", view:{lat:45,lng:-100,altitude:2.2}, sound:"sounds/black-bear.mp3", habitat:"Forêts et montagnes", diet:"Omnivore", status:"Préoccupation mineure", description:"L’ours noir est un mammifère robuste et principalement forestier. Malgré sa taille, il grimpe très bien aux arbres et mange des végétaux comme de petits animaux.", fact:"La couleur de son pelage varie du noir au brun clair." },
  "South America": { id:"amerique-sud-autres", region:"Autres régions d’Amérique du Sud", animal:"Capybara", latin:"Hydrochoerus hydrochaeris", emoji:"🦫", color:"#6b9b72", view:{lat:-15,lng:-60,altitude:2.2}, sound:"sounds/capybara.mp3", habitat:"Zones humides, rivières et marécages", diet:"Herbivore", status:"Préoccupation mineure", description:"Le capybara est le plus grand rongeur du monde. Très sociable, il vit près de l’eau en groupes et nage avec aisance grâce à ses pattes partiellement palmées.", fact:"Ses yeux, ses oreilles et ses narines sont placés haut sur sa tête." },
  Oceania: { id:"oceanie-autres", region:"Autres régions d’Océanie", animal:"Casoar", latin:"Casuarius", emoji:"🐦", color:"#548b78", view:{lat:-15,lng:150,altitude:2.2}, sound:"sounds/cassowary.mp3", habitat:"Forêts tropicales humides", diet:"Principalement des fruits", status:"Variable selon l’espèce", description:"Le casoar est un grand oiseau incapable de voler qui vit dans les forêts tropicales d’Océanie. Il contribue à la régénération de la forêt en dispersant les graines.", fact:"Le casoar peut courir rapidement dans la végétation dense." },
  Antarctica: { id:"antarctique-autres", region:"Régions antarctiques", animal:"Phoque de Weddell", latin:"Leptonychotes weddellii", emoji:"🦭", color:"#83b8c7", view:{lat:-75,lng:0,altitude:2.2}, sound:"sounds/weddell-seal.mp3", habitat:"Banquise et eaux antarctiques", diet:"Poissons et calmars", status:"Préoccupation mineure", description:"Le phoque de Weddell vit autour de l’Antarctique. Il plonge sous la glace pour chercher sa nourriture et utilise ses dents pour maintenir des trous de respiration.", fact:"Il peut effectuer de longues plongées sous la glace." }
};
const regionOf = f => {
  const p = f.properties;
  return regionByCode[p.ADM0_A3] || regionByCode[p.ISO_A3] || fallbackRegions[p.CONTINENT] || null;
};

const $ = id => document.getElementById(id);
const panel = $("panel");
const soundBtn = $("soundBtn");
const readBtn = $("readBtn");
const messageEl = $("message");

let hoveredRegion = null;
let selectedRegion = null;

const hexToRgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};


const world = Globe()($("globe"))
  .globeImageUrl("//unpkg.com/three-globe/example/img/earth-night.jpg")
  .backgroundImageUrl("//unpkg.com/three-globe/example/img/night-sky.png")
  .atmosphereColor("#7fb3ff")
  .polygonsTransitionDuration(300)
  .polygonSideColor(() => "rgba(0, 0, 0, 0.25)")
  .polygonStrokeColor(() => "rgba(0, 0, 0, 0.6)")
  .polygonLabel(d => {
    const p = d.properties;
    const r = regionOf(d);
    const country = p.NAME_FR || p.ADMIN;
    return r
      ? `<div style="text-align:center"><b>${country}</b><br>${r.emoji} ${r.animal}<br><small>Clique pour en savoir plus</small></div>`
      : `<div style="text-align:center"><b>${country}</b><br><small>Pas encore d'animal assigné</small></div>`;
  })
  .onPolygonHover(d => {
    hoveredRegion = d ? regionOf(d) || null : null;
    document.body.style.cursor = hoveredRegion ? "pointer" : "default";
    applyStyles();
  })
  .onPolygonClick(d => {
    const r = regionOf(d);
    if (r) selectRegion(r);
  });

world.controls().autoRotate = true;
world.controls().autoRotateSpeed = 0.5;


function applyStyles() {
  world
    .polygonCapColor(d => {
      const r = regionOf(d);
      if (!r) return NO_ANIMAL_COLOR;
      const dimmed = selectedRegion && r !== selectedRegion && r !== hoveredRegion;
      return hexToRgba(r.color, dimmed ? 0.45 : 0.95);
    })
    .polygonAltitude(d => {
      const r = regionOf(d);
      if (!r) return 0.004;
      return r === hoveredRegion || r === selectedRegion ? 0.05 : 0.012;
    });
}


fetch(GEOJSON_URL)
  .then(res => res.json())
  .then(data => {
    world.polygonsData(data.features);
    applyStyles();
    $("loader").classList.add("done");
  })
  .catch(() => {
    $("loader").textContent = "Impossible de charger la carte. Vérifie ta connexion et lance un serveur local.";
  });

window.addEventListener("resize", () => world.width(window.innerWidth).height(window.innerHeight));


const IMAGE_FILES = {
  
};

const IMAGE_FOLDERS = ["images/animals/", "images/"];
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif", "gif", "JPG", "PNG"];
const foundImages = {};
let imageRequest = 0;


const slug = text =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function imageCandidates(r) {
  const animal = r.animal.replace(/\s*\(.*\)/, "");
  const soundName = r.sound ? r.sound.split("/").pop().replace(/\.\w+$/, "") : null;
  const names = [...new Set([
    r.id,                              
    soundName,                         
    slug(animal),                      
    slug(animal).replace(/-/g, "_"),   
    animal,                            
    animal.toLowerCase()              
  ].filter(Boolean))];

  const paths = [IMAGE_FILES[r.id], r.image].filter(Boolean);
  names.forEach(name =>
    IMAGE_FOLDERS.forEach(folder =>
      IMAGE_EXTENSIONS.forEach(ext => paths.push(encodeURI(`${folder}${name}.${ext}`)))));
  return paths;
}


function showAnimalImage(r) {
  const request = ++imageRequest;
  const img = $("animalImage");
  const fallback = $("imageFallback");

  img.hidden = true;
  img.removeAttribute("src");
  img.alt = r.animal;
  fallback.textContent = r.emoji;
  fallback.hidden = false;

  const paths = foundImages[r.id] ? [foundImages[r.id]] : imageCandidates(r);

  const tryPath = i => {
    if (request !== imageRequest) return;
    if (i >= paths.length) {
      console.warn(`Aucune photo trouvée pour "${r.animal}". Nom conseillé : images/animals/${r.id}.jpg`);
      return;
    }
    const probe = new Image();
    probe.onload = () => {
      if (request !== imageRequest) return;
      foundImages[r.id] = paths[i];
      img.src = paths[i];
      img.hidden = false;
      fallback.hidden = true;
    };
    probe.onerror = () => tryPath(i + 1);
    probe.src = paths[i];
  };
  tryPath(0);
}


function selectRegion(r) {
  selectedRegion = r;
  document.documentElement.style.setProperty("--animal", r.themeColor || r.color);
  stopAudio();
  stopSpeech();
  hideMessage();

  selectedRegion = r;
  applyStyles();

  world.controls().autoRotate = false;
  world.pointOfView(r.view, 1200);

  $("emoji").textContent = r.emoji;
  showAnimalImage(r);
  $("animal").textContent = r.animal;
  $("latin").textContent = r.latin;
  $("region").textContent = "📍 " + r.region;
  $("description").textContent = r.description;
  $("habitat").textContent = r.habitat;
  $("diet").textContent = r.diet;
  $("status").textContent = r.status;
  $("fact").textContent = r.fact;

  panel.scrollTop = 0;
  panel.classList.remove("hidden");
}

$("close").onclick = () => {
  stopAudio();
  stopSpeech();
  selectedRegion = null;
  applyStyles();
  panel.classList.add("hidden");
  world.controls().autoRotate = true;
};


let messageTimer = null;
function showMessage(text) {
  messageEl.textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(hideMessage, 5000);
}
function hideMessage() {
  messageEl.textContent = "";
}


const SOUND_LABEL = "Écouter le cri";
let currentAudio = null;

function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  soundBtn.classList.remove("playing");
  soundBtn.textContent = SOUND_LABEL;
}

soundBtn.onclick = () => {
  if (currentAudio) {
    stopAudio();
    return;
  }
  stopSpeech();

  if (!selectedRegion.sound) {
    showMessage("Aucun fichier son n’a encore été ajouté pour cet animal.");
    return;
  }
  const audio = new Audio(selectedRegion.sound);
  currentAudio = audio;
  soundBtn.classList.add("playing");
  soundBtn.textContent = "⏹ Arrêter";

  const fail = () => {
    if (currentAudio !== audio) return;
    stopAudio();
    showMessage("Fichier son introuvable : " + selectedRegion.sound);
  };

  audio.addEventListener("ended", () => {
    if (currentAudio === audio) stopAudio();
  });
  audio.addEventListener("error", fail);
  audio.play().catch(fail);
};



const READ_LABEL = "Lire la définition";
let currentVoice = null;

function stopSpeech() {
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
    currentVoice = null;
  }
  readBtn.classList.remove("playing");
  readBtn.textContent = READ_LABEL;
}

readBtn.onclick = () => {
  if (currentVoice) {
    stopSpeech();
    return;
  }
  stopAudio();
  hideMessage();

  const path = selectedRegion.voice || `voices/${selectedRegion.id}.mp3`;
  const audio = new Audio(path);
  currentVoice = audio;
  readBtn.classList.add("playing");
  readBtn.textContent = "⏹ Arrêter la lecture";

  const fail = () => {
    if (currentVoice !== audio) return;
    stopSpeech();
    showMessage("Fichier audio introuvable : " + path);
  };

  audio.addEventListener("ended", () => {
    if (currentVoice === audio) stopSpeech();
  });
  audio.addEventListener("error", fail);
  audio.play().catch(fail);
};

let lastRandomCountry = null;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

$("randomBtn").onclick = async () => {
  
  const choices = world.polygonsData().filter(f => regionOf(f) && f !== lastRandomCountry);
  if (!choices.length) return; 

  const country = choices[Math.floor(Math.random() * choices.length)];
  lastRandomCountry = country;

  const p = country.properties;
  const r = regionOf(country);
  const target = p.LABEL_X != null && p.LABEL_Y != null
    ? { lat: p.LABEL_Y, lng: p.LABEL_X, altitude: r.view.altitude }
    : r.view;

  
  $("randomBtn").disabled = true;
  stopAudio();
  stopSpeech();
  panel.classList.add("hidden");
  selectedRegion = null;
  applyStyles();
  world.controls().autoRotate = false;

  
  const now = world.pointOfView();
  world.pointOfView({ lat: 10, lng: now.lng + 180, altitude: 2.8 }, 1200);
  await wait(1250);

  
  world.pointOfView(target, 1600);
  await wait(1650);

  
  selectedRegion = r;
  applyStyles();
  await wait(900);

  
  selectRegion(r)
  world.pointOfView(target, 1200); 
  $("region").textContent = `📍 ${p.NAME_FR || p.ADMIN} (${r.region})`;
  $("randomBtn").disabled = false;
};