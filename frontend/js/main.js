// Constantes
const WORLD = [[-90, -180], [90, 180]];
const TILES = {
  moon: "https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303ppd_v02/1.0.0/default/default028mm/{z}/{y}/{x}.jpg",
  mars: "https://trek.nasa.gov/tiles/Mars/EQ/Mars_Viking_MDIM21_ClrMosaic_global_232m/1.0.0/default/default028mm/{z}/{y}/{x}.jpg"
};
const TEXTS = {
  es: {
    "home-subtitle": "Elegí un mundo para explorar",
    moon: "🌕 Luna",
    mars: "🔴 Marte",
    back: "← Volver al inicio",
    prev: "Anterior",
    next: "Siguiente",
    "ready-title": "¿Listo para jugar?",
    "back-short": "Volver",
    play: "¡Jugar!",
    close: "Cerrar",
    lang: "🌐 English",
    photo: "Foto: ",
    correct: "¡Correcto!",
    wrong: "Casi. ¡Probá de nuevo!",
    "next-question": "Siguiente pregunta",
    "end-title": "¡Terminaste!",
    "end-map": "Volver al mapa",
    "question-of": "Pregunta {n} de {total}",
    score: "Acertaste {n} de {total} al primer intento",
    "nickname-label": "Tu apodo (3 a 20 letras o números)",
    "nickname-invalid": "El apodo debe tener de 3 a 20 letras, números o _",
    ranking: "🏆 Ranking",
    "ranking-title": "🏆 Los mejores",
    "total-points": "Tenés {n} puntos en total",
    "card-gold": "🥇 ¡Ganaste la ficha dorada de {name}!",
    "card-silver": "🥈 ¡Ganaste la ficha plateada de {name}!",
    "my-cards": "🎴 Mis fichas",
    "cards-empty": "Jugá una máquina para empezar tu colección."
  },
  en: {
    "home-subtitle": "Choose a world to explore",
    moon: "🌕 Moon",
    mars: "🔴 Mars",
    back: "← Back to start",
    prev: "Previous",
    next: "Next",
    "ready-title": "Ready to play?",
    "back-short": "Back",
    play: "Play!",
    close: "Close",
    lang: "🌐 Español",
    photo: "Photo: ",
    correct: "Correct!",
    wrong: "Almost. Try again!",
    "next-question": "Next question",
    "end-title": "You did it!",
    "end-map": "Back to the map",
    "question-of": "Question {n} of {total}",
    score: "You got {n} of {total} on the first try",
    "nickname-label": "Your nickname (3 to 20 letters or numbers)",
    "nickname-invalid": "The nickname needs 3 to 20 letters, numbers or _",
    ranking: "🏆 Ranking",
    "ranking-title": "🏆 Top players",
    "total-points": "You have {n} points in total",
    "card-gold": "🥇 You won the gold {name} card!",
    "card-silver": "🥈 You won the silver {name} card!",
    "my-cards": "🎴 My cards",
    "cards-empty": "Play a machine to start your collection."
  }
};

// Elementos de la página
const home = document.getElementById("home");
const mapDiv = document.getElementById("map");
const storyPrev = document.getElementById("story-prev");
const backButton = document.getElementById("back");
const langButton = document.getElementById("lang-button");


// Idioma
let lang = "es";

function translate() {
  document.querySelectorAll("[data-t]").forEach((element) => {
    element.textContent = TEXTS[lang][element.dataset.t];
  });
}

// Mapa
const map = L.map("map", {
  crs: L.CRS.EPSG4326,
  minZoom: 1,
  maxZoom: 7,
  zoomSnap: 0.5
});

map.setView([0, 0], 1);

const pins = L.layerGroup().addTo(map);
let tileLayer = null;

// Mostrar el mundo elegido
function showWorld(world) {
  home.classList.add("hidden");
  mapDiv.classList.remove("hidden");
  backButton.classList.remove("hidden");
  map.invalidateSize();

  if (tileLayer) {
    map.removeLayer(tileLayer);
  }
  tileLayer = L.tileLayer(TILES[world], {
    noWrap: true,
    maxNativeZoom: 5,
    bounds: WORLD
  }).addTo(map);

  pins.clearLayers();
  fetch(`api/machines?world=${world}`)
    .then((response) => response.json())
    .then((machines) => {
      machines.forEach((machine) => {
        L.marker([machine.lat, machine.lng]).on("click", () => openStory(machine.id)).addTo(pins);
      });
    });

  const zoom = map.getBoundsZoom(WORLD, true);
  map.setView([0, 0], zoom);
  map.setMinZoom(zoom);
}

// Historia de una máquina
const story = document.getElementById("story");
const storyTitle = document.getElementById("story-title");
const storyPhoto = document.getElementById("story-photo");
const storyCredit = document.getElementById("story-credit");
const storyText = document.getElementById("story-text");
const storyNext = document.getElementById("story-next");
const storyClose = document.getElementById("story-close");
const sceneView = document.getElementById("scene-view");
const readyView = document.getElementById("ready-view");
const quizView = document.getElementById("quiz-view");
const playButton = document.getElementById("play");
const readyBack = document.getElementById("ready-back");
const photoBox = document.getElementById("photo-box");
const readyClose = document.getElementById("ready-close");
const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizResult = document.getElementById("quiz-result");
const quizProgress = document.getElementById("quiz-progress");
const quizNext = document.getElementById("quiz-next");
const endView = document.getElementById("end-view");
const endScore = document.getElementById("end-score");
const endPoints = document.getElementById("end-points");
const endCard = document.getElementById("end-card");
const endClose = document.getElementById("end-close");
const nicknameInput = document.getElementById("nickname");
const nicknameError = document.getElementById("nickname-error");

// Ranking y fichas
const ranking = document.getElementById("ranking");
const rankingList = document.getElementById("ranking-list");
const rankingButton = document.getElementById("ranking-button");
const rankingClose = document.getElementById("ranking-close");
const cards = document.getElementById("cards");
const cardsMessage = document.getElementById("cards-message");
const cardsList = document.getElementById("cards-list");
const cardsButton = document.getElementById("cards-button");
const cardsClose = document.getElementById("cards-close");

let scenes = [];
let sceneIndex = 0;
let questions = [];
let questionIndex = 0;
let firstTryCount = 0;
let failedBefore = false;
let currentId = null;
let nickname = "";

const views = { scene: sceneView, ready: readyView, quiz: quizView, end: endView };

function showView(name) {
  Object.keys(views).forEach((key) => {
    views[key].classList.toggle("hidden", key !== name);
  });
  const isBig = name === "ready" || name === "end";
  photoBox.classList.toggle("hidden", isBig);
  storyTitle.classList.toggle("hidden", isBig);
  storyClose.classList.toggle("hidden", isBig);
}

function showScene() {
  storyText.textContent = scenes[sceneIndex][lang];
  storyPrev.classList.toggle("hidden", sceneIndex === 0);
}

function showQuestion() {
  const current = questions[questionIndex];
  failedBefore = false;
  quizProgress.textContent = TEXTS[lang]["question-of"]
    .replace("{n}", questionIndex + 1)
    .replace("{total}", questions.length);
  quizQuestion.textContent = current[lang];
  quizResult.textContent = "";
  quizNext.classList.add("hidden");
  quizOptions.innerHTML = "";
  current.options.forEach((option) => {
    const button = document.createElement("button");
    button.textContent = option[lang];
    button.dataset.id = option.id;
    button.addEventListener("click", () => answer(button));
    quizOptions.appendChild(button);
  });
  showView("quiz");
}

function startQuiz() {
  questionIndex = 0;
  firstTryCount = 0;
  showQuestion();
}

function showEnd() {
  endScore.textContent = TEXTS[lang].score
    .replace("{n}", firstTryCount)
    .replace("{total}", questions.length);
  endPoints.textContent = "";
  endCard.textContent = "";
  fetch(`api/players/${encodeURIComponent(nickname)}/progress`)
    .then((response) => response.json())
    .then((progress) => {
      endPoints.textContent = TEXTS[lang]["total-points"].replace("{n}", progress.points);
      const type = progress.perfect.includes(currentId) ? "card-gold" : "card-silver";
      endCard.textContent = TEXTS[lang][type].replace("{name}", storyTitle.textContent);
    });
  showView("end");
}

function answer(button) {
  fetch(`api/machines/${currentId}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ optionId: Number(button.dataset.id), nickname: nickname })
  })
    .then((response) => response.json())
    .then((result) => {
      if (result.correct) {
        if (!failedBefore) {
          firstTryCount = firstTryCount + 1;
        }
        button.classList.add("correct");
        quizResult.textContent = TEXTS[lang].correct;
        quizOptions.querySelectorAll("button").forEach((b) => {
          b.disabled = true;
        });
        quizNext.classList.remove("hidden");
      } else {
        failedBefore = true;
        button.classList.add("wrong");
        button.disabled = true;
        quizResult.textContent = TEXTS[lang].wrong;
      }
    });
}

function openStory(id) {
  fetch(`api/machines/${id}`)
    .then((response) => response.json())
    .then((machine) => {
      storyTitle.textContent = machine.name[lang];
      storyPhoto.src = machine.photo.url;
      storyPhoto.alt = machine.name[lang];
      storyCredit.textContent = TEXTS[lang].photo + machine.photo.credit;
      scenes = machine.scenes;
      questions = machine.questions;
      currentId = id;
      sceneIndex = 0;
      showScene();
      showView("scene");
      story.classList.remove("hidden");
    });
}

storyPrev.addEventListener("click", () => {
  sceneIndex = sceneIndex - 1;
  showScene();
});

storyNext.addEventListener("click", () => {
  if (sceneIndex === scenes.length - 1) {
    showView("ready");
  } else {
    sceneIndex = sceneIndex + 1;
    showScene();
  }
});

readyBack.addEventListener("click", () => {
  showView("scene");
});

function register() {
  const value = nicknameInput.value.trim();
  fetch("api/players", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nickname: value })
  }).then((response) => {
    if (!response.ok) {
      nicknameError.dataset.t = "nickname-invalid";
      translate();
      return;
    }
    nickname = value;
    delete nicknameError.dataset.t;
    nicknameError.textContent = "";
    startQuiz();
  });
}

playButton.addEventListener("click", register);

quizNext.addEventListener("click", () => {
  questionIndex = questionIndex + 1;
  if (questionIndex === questions.length) {
    showEnd();
  } else {
    showQuestion();
  }
});

function closeStory() {
  story.classList.add("hidden");
}

storyClose.addEventListener("click", closeStory);
readyClose.addEventListener("click", closeStory);
endClose.addEventListener("click", closeStory);

function showRanking() {
  fetch("api/ranking")
    .then((response) => response.json())
    .then((players) => {
      rankingList.innerHTML = "";
      players.forEach((player) => {
        const item = document.createElement("li");
        item.textContent = `${player.nickname}: ${player.points}`;
        rankingList.appendChild(item);
      });
      ranking.classList.remove("hidden");
    });
}

function showCards() {
  cardsList.innerHTML = "";
  cardsMessage.classList.toggle("hidden", nickname !== "");
  cards.classList.remove("hidden");
  if (nickname === "") {
    return;
  }
  Promise.all([
    fetch("api/machines").then((response) => response.json()),
    fetch(`api/players/${encodeURIComponent(nickname)}/progress`).then((response) => response.json())
  ]).then(([machines, progress]) => {
        machines.forEach((machine) => {
      const item = document.createElement("li");
      if (progress.perfect.includes(machine.id)) {
        item.className = "gold";
      } else if (progress.completed.includes(machine.id)) {
        item.className = "silver";
      }
      const photo = document.createElement("img");
      photo.src = machine.photo.url;
      photo.alt = machine.name[lang];
      const name = document.createElement("p");
      name.textContent = machine.name[lang];
      const credit = document.createElement("small");
      credit.textContent = TEXTS[lang].photo + machine.photo.credit;
      item.append(photo, name, credit);
      cardsList.appendChild(item);
    });
  });
}

// Botones de la portada
document.querySelectorAll("[data-world]").forEach((button) => {
  button.addEventListener("click", () => showWorld(button.dataset.world));
});

rankingButton.addEventListener("click", showRanking);

rankingClose.addEventListener("click", () => {
  ranking.classList.add("hidden");
});

// Botón de mis fichas
cardsButton.addEventListener("click", showCards);

cardsClose.addEventListener("click", () => {
  cards.classList.add("hidden");
});

// Botón de volver al inicio
backButton.addEventListener("click", () => {
  mapDiv.classList.add("hidden");
  backButton.classList.add("hidden");
  home.classList.remove("hidden");
});

langButton.addEventListener("click", () => {
  lang = lang === "es" ? "en" : "es";
  translate();
});

translate();