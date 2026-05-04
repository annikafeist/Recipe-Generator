const profiles = [
  { id: "papa", name: "Papa", age: 38, role: "Adult", emoji: "👨", skill: "Quick slicing and cooking", color: "#70d6ff", mode: "Functional" },
  { id: "mama", name: "Mama", age: 36, role: "Adult", emoji: "👩", skill: "Planning and seasoning", color: "#ffb703", mode: "Efficient" },
  { id: "lara", name: "Lara", age: 6, role: "Kid", emoji: "🧒", skill: "Finding, washing, mixing", color: "#5ef0a1", mode: "Playful" },
  { id: "ben", name: "Ben", age: 10, role: "Kid", emoji: "👦", skill: "Weighing, stirring, quiz mode", color: "#ff6b6b", mode: "Adventure" },
];

const inventory = [
  { name: "Tomatoes", amount: 4, expires: "tomorrow", status: "expiring" },
  { name: "Eggs", amount: 3, expires: "in 4 days", status: "fresh" },
  { name: "Onions", amount: 2, expires: "in 5 days", status: "fresh" },
  { name: "Broccoli", amount: 1, expires: "today", status: "expiring" },
  { name: "Pasta", amount: 1, expires: "in 2 months", status: "fresh" },
  { name: "Yogurt", amount: 2, expires: "soon", status: "expiring" },
];

const recipes = [
  {
    id: "bowl",
    title: "Rainbow Pasta Bowl",
    time: "20 min",
    hunger: "medium",
    level: "family friendly",
    score: 96,
    ingredients: ["Pasta", "Tomatoes", "Broccoli", "Eggs"],
    note: "Uses broccoli and tomatoes first.",
    kidTask: "Wash the tomatoes and sort the colorful ingredients.",
    adultTask: "Cook the pasta and mix the sauce safely.",
  },
  {
    id: "omelette",
    title: "Turbo Omelette",
    time: "10 min",
    hunger: "small",
    level: "easy",
    score: 88,
    ingredients: ["Eggs", "Yogurt", "Onions"],
    note: "Good for a quick family dinner.",
    kidTask: "Crack the eggs with the rhythm helper.",
    adultTask: "Handle the pan and heat safely.",
  },
  {
    id: "adventure",
    title: "Broccoli Adventure Curry",
    time: "30 min",
    hunger: "large",
    level: "adventure",
    score: 91,
    ingredients: ["Broccoli", "Tomatoes", "Onions"],
    note: "A bigger family project with mini-game checkpoints.",
    kidTask: "Find 3 green broccoli trees and unlock the quiz.",
    adultTask: "Steam, season, and check the texture.",
  },
];

const challenges = [
  { title: "Color quiz", text: "What color is a ripe tomato?", tag: "Touch" },
  { title: "Detective mission", text: "Find 3 red peppers in the kitchen.", tag: "Voice" },
  { title: "Timer challenge", text: "Set the table before the blue bar fills.", tag: "Mixed" },
];

const cookingSteps = [
  {
    title: "Who is cooking?",
    prompt: "First, the AI asks who is helping right now.",
    detail: "Pick one or more helpers for Co-Cooking mode.",
  },
  {
    title: "Ingredients check",
    prompt: "Next, the AI shows only the ingredients for this recipe.",
    detail: "Confirm that the key items are on the counter.",
  },
  {
    title: "First action",
    prompt: "Now the AI gives the first hands-on step.",
    detail: "Adults handle hot or sharp tasks, kids get safe missions.",
  },
  {
    title: "Mini-game checkpoint",
    prompt: "A small game unlocks the next step.",
    detail: "Use voice or touch to continue when the mission is done.",
  },
  {
    title: "Done!",
    prompt: "The AI confirms the step is complete and moves to the final reward screen.",
    detail: "This is the last guided cooking prompt before the finish.",
  },
];

const state = {
  phase: 1,
  selectedProfile: "lara",
  activeHelpers: ["papa", "lara"],
  hunger: "medium",
  time: "20 min",
  activeRecipe: "bowl",
  cookingStep: 0,
  completedSteps: 2,
};

const phaseTitle = document.getElementById("phaseTitle");
const phaseKicker = document.getElementById("phaseKicker");
const phaseContent = document.getElementById("phaseContent");
const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");
const phaseState = document.getElementById("phaseState");
const profileState = document.getElementById("profileState");
const heroStatus = document.getElementById("heroStatus");
const uiMode = document.getElementById("uiMode");
const inventoryList = document.getElementById("inventoryList");
const helperGrid = document.getElementById("helperGrid");
const safetyNote = document.getElementById("safetyNote");
const scanBtn = document.getElementById("scanBtn");

function activeProfile() {
  return profiles.find((profile) => profile.id === state.selectedProfile) ?? profiles[0];
}

function isChildContext() {
  return activeProfile().role === "Kid";
}

function renderInventory() {
  inventoryList.innerHTML = inventory
    .map(
      (item) => `
        <li class="inventory-item ${item.status}">
          <div>
            <span class="name">${item.name}</span>
            <span class="meta">${item.amount} pieces · ${item.expires}</span>
          </div>
          <strong>${item.status === "expiring" ? "Use-Me-First" : "OK"}</strong>
        </li>
      `,
    )
    .join("");
}

function renderHelpers() {
  helperGrid.innerHTML = profiles
    .map(
      (profile) => `
        <button class="helper-badge ${state.activeHelpers.includes(profile.id) ? "active" : ""}" data-helper="${profile.id}">
          <span>${profile.emoji}</span>
          <div>
            <strong>${profile.name}</strong>
            <div class="meta">${profile.skill}</div>
          </div>
        </button>
      `,
    )
    .join("");
}

function renderPhaseOne() {
  const cards = profiles
    .map(
      (profile) => `
        <button class="profile-card ${state.selectedProfile === profile.id ? "active" : ""}" data-profile="${profile.id}">
          <div class="profile-avatar" style="background:${profile.color}33">${profile.emoji}</div>
          <div class="profile-meta">
            <div>
              <strong>${profile.name}</strong>
              <div class="meta">${profile.role} · ${profile.age} years</div>
            </div>
            <span>${profile.mode}</span>
          </div>
        </button>
      `,
    )
    .join("");

  phaseContent.innerHTML = `
    <section class="phase-block">
      <div class="phase-note">
        Splash screen, Netflix-style profile selection, and contextual UI changes based on age.
      </div>
      <div class="profile-grid">${cards}</div>
      <div class="card">
        <strong>Active UI perspective</strong>
        <p>${isChildContext() ? "Larger text, simpler language, and playful visuals." : "Faster navigation, denser information, and direct controls."}</p>
      </div>
    </section>
  `;
}

function renderPhaseTwo() {
  phaseContent.innerHTML = `
    <section class="phase-block">
      <div class="phase-note">
        The AI checks inventory before suggesting what to cook, with scan mode, quick-add voice input, and highlights for expiring food.
      </div>
      <div class="controls-grid">
        <div class="control-group">
          <strong>Scan mode</strong>
          <p>Photo of a receipt or the fridge interior.</p>
          <div class="chip-row">
            <button class="chip active">Receipt scan</button>
            <button class="chip">Fridge photo</button>
          </div>
        </div>
        <div class="control-group">
          <strong>Quick add</strong>
          <p>Voice input like: "We still have three eggs."</p>
          <div class="chip-row">
            <button class="chip active">Voice</button>
            <button class="chip">Typing</button>
          </div>
        </div>
      </div>
      <div class="card">
        <strong>Trigger</strong>
        <p>Press "What should we cook today?" once the pantry is up to date.</p>
      </div>
    </section>
  `;
}

function renderPhaseThree() {
  const cards = recipes
    .map(
      (recipe) => `
        <button class="recipe-card ${state.activeRecipe === recipe.id ? "active" : ""}" data-recipe="${recipe.id}">
          <div class="recipe-meta">
            <div>
              <strong>${recipe.title}</strong>
              <div class="meta">${recipe.time} · ${recipe.level}</div>
            </div>
            <span class="score">${recipe.score}% match</span>
          </div>
          <p>${recipe.note}</p>
          <div class="chip-row">
            ${recipe.ingredients.map((ingredient) => `<span class="chip active">${ingredient}</span>`).join("")}
          </div>
        </button>
      `,
    )
    .join("");

  phaseContent.innerHTML = `
    <section class="phase-block">
      <div class="phase-note">
        The AI asks about hunger, time, and appetite, then returns three recipe cards ranked by pantry fit and profile skill.
      </div>
      <div class="controls-grid">
        <div class="control-group">
          <strong>Hunger</strong>
          <div class="chip-row" data-control="hunger">
            <button class="chip ${state.hunger === "small" ? "active" : ""}" data-value="small">Small</button>
            <button class="chip ${state.hunger === "medium" ? "active" : ""}" data-value="medium">Medium</button>
            <button class="chip ${state.hunger === "large" ? "active" : ""}" data-value="large">Large</button>
          </div>
        </div>
        <div class="control-group">
          <strong>Time</strong>
          <div class="chip-row" data-control="time">
            <button class="chip ${state.time === "10 min" ? "active" : ""}" data-value="10 min">10 min</button>
            <button class="chip ${state.time === "20 min" ? "active" : ""}" data-value="20 min">20 min</button>
            <button class="chip ${state.time === "30 min" ? "active" : ""}" data-value="30 min">30 min</button>
          </div>
        </div>
      </div>
      <div class="recipe-grid">${cards}</div>
    </section>
  `;
}

function renderPhaseFour() {
  const recipe = recipes.find((entry) => entry.id === state.activeRecipe) ?? recipes[0];
  const currentStep = cookingSteps[state.cookingStep] ?? cookingSteps[0];
  phaseContent.innerHTML = `
    <section class="phase-block">
      <div class="phase-note">
        The AI now guides the cooking flow one step at a time so it never asks for everything at once.
      </div>
      <div class="card">
        <strong>${currentStep.title}</strong>
        <p>${currentStep.prompt}</p>
        <p>${currentStep.detail}</p>
      </div>
      <div class="card">
        <strong>Task splitting</strong>
        <p><strong>${profiles.find((entry) => entry.id === state.activeHelpers[0])?.name ?? "Papa"}:</strong> ${recipe.adultTask}</p>
        <p><strong>Lara:</strong> ${recipe.kidTask}</p>
      </div>
      <div class="chip-row">
        ${cookingSteps
          .map(
            (step, index) => `<span class="chip ${index === state.cookingStep ? "active" : ""}">${index + 1}. ${step.title}</span>`,
          )
          .join("")}
      </div>
      <div class="timeline">
        ${[
          { title: "Prepare", text: "Lay out ingredients and wash hands.", done: true },
          { title: "Mini-game", text: "Color quiz, detective mission, or timer challenge.", done: state.completedSteps >= 2 },
          { title: "Feedback", text: "Say 'Done!' or tap the badge button.", done: state.completedSteps >= 3 },
        ]
          .map(
            (step, index) => `
              <div class="timeline-step ${step.done ? "active" : ""}">
                <span class="timeline-dot"></span>
                <div>
                  <strong>${step.title}</strong><br />
                  <small>${step.text}</small>
                </div>
                <span>${index < state.completedSteps ? "Done" : "Open"}</span>
              </div>
            `,
          )
          .join("")}
      </div>
      <div class="challenge-grid">
        ${challenges
          .map(
            (challenge) => `
              <div class="challenge-card">
                <div class="challenge-meta">
                  <strong>${challenge.title}</strong>
                  <span class="tag">${challenge.tag}</span>
                </div>
                <p>${challenge.text}</p>
              </div>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderPhaseFive() {
  phaseContent.innerHTML = `
    <section class="phase-block final-card">
      <div>
        <div class="phase-note">
          Final scene: save a meal photo, award XP, update inventory, and collect emoji feedback.
        </div>
        <div class="photo-slot">
          <div>
            <h3>Meal photo</h3>
            <p>A shared picture of the meal is stored in the app.</p>
          </div>
        </div>
      </div>
      <div class="xp-banner">
        <strong>Rewards</strong>
        <p>Lara levels up from veggie apprentice to sauce master. Parents get efficiency bonuses for safe co-cooking.</p>
        <div class="chip-row">
          <span class="chip active">+10 cooking points</span>
          <span class="chip active">Badge: Broccoli Pro</span>
          <span class="chip active">Inventory updated</span>
        </div>
      </div>
    </section>
  `;
}

function renderPhase() {
  const profile = activeProfile();
  const titles = {
    1: ["Welcome & Profile", "The Netflix moment"],
    2: ["Inventory & Status Check", "What is already there?"],
    3: ["Recipe Matching", "AI generation"],
    4: ["Guided Cooking", "Gamified core loop"],
    5: ["Completion & Rewards", "Meal ready"],
  };

  phaseKicker.textContent = `Phase ${state.phase}`;
  phaseTitle.textContent = titles[state.phase][0];
  phaseState.textContent = `Phase ${state.phase}`;
  profileState.textContent = `${profile.name} · ${profile.role}`;
  uiMode.textContent = isChildContext() ? "Child friendly" : "Admin UI";
  safetyNote.textContent = isChildContext()
    ? "Safety first: ask an adult before pouring hot water or moving the pan."
    : "Safety first: critical steps can be delegated to adult helpers.";

  heroStatus.textContent =
    state.phase === 1
      ? profile.role === "Kid"
        ? `Hi ${profile.name}! Ready for a cooking adventure?`
        : `${profile.name} is ready for the setup flow.`
      : state.phase === 2
        ? "Inventory scan in progress."
        : state.phase === 3
          ? "Matching recipes with hunger, time, and helpers."
          : state.phase === 4
            ? "Voice and touch guide the recipe steps."
            : "Reward moment: photo, XP, and feedback are ready.";

  if (state.phase === 1) {
    renderPhaseOne();
  } else if (state.phase === 2) {
    renderPhaseTwo();
  } else if (state.phase === 3) {
    renderPhaseThree();
  } else if (state.phase === 4) {
    if (state.cookingStep >= cookingSteps.length) {
      state.cookingStep = cookingSteps.length - 1;
    }
    renderPhaseFour();
  } else {
    renderPhaseFive();
  }

  document.querySelectorAll(".step").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.phase) === state.phase);
  });

  backBtn.disabled = state.phase === 1;
  nextBtn.textContent = state.phase === 5 ? "Back to profile" : "Next";
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const profileCard = event.target.closest("[data-profile]");
    if (profileCard) {
      state.selectedProfile = profileCard.dataset.profile;
      renderPhase();
      return;
    }

    const helperBadge = event.target.closest("[data-helper]");
    if (helperBadge) {
      const helperId = helperBadge.dataset.helper;
      state.activeHelpers = state.activeHelpers.includes(helperId)
        ? state.activeHelpers.filter((entry) => entry !== helperId)
        : [...state.activeHelpers, helperId];
      renderHelpers();
      renderPhase();
      return;
    }

    const recipeCard = event.target.closest("[data-recipe]");
    if (recipeCard) {
      state.activeRecipe = recipeCard.dataset.recipe;
      renderPhase();
      return;
    }

    const chip = event.target.closest("[data-value]");
    if (chip) {
      const control = chip.parentElement.dataset.control;
      if (control === "hunger") {
        state.hunger = chip.dataset.value;
      }
      if (control === "time") {
        state.time = chip.dataset.value;
      }
      renderPhase();
      return;
    }

    const step = event.target.closest(".step");
    if (step) {
      state.phase = Number(step.dataset.phase);
      renderPhase();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (state.phase === 4 && state.cookingStep < cookingSteps.length - 1) {
      state.cookingStep += 1;
      renderPhase();
      return;
    }

    state.phase = state.phase < 5 ? state.phase + 1 : 1;
    if (state.phase === 2) {
      state.completedSteps = Math.min(state.completedSteps + 1, 3);
    }
    if (state.phase === 4) {
      state.cookingStep = 0;
    }
    renderHelpers();
    renderPhase();
  });

  backBtn.addEventListener("click", () => {
    if (state.phase === 4 && state.cookingStep > 0) {
      state.cookingStep -= 1;
      renderPhase();
      return;
    }

    if (state.phase > 1) {
      state.phase -= 1;
      if (state.phase !== 4) {
        state.cookingStep = 0;
      }
      renderPhase();
    }
  });

  scanBtn.addEventListener("click", () => {
    state.phase = 2;
    state.cookingStep = 0;
    renderPhase();
  });
}

function init() {
  renderInventory();
  renderHelpers();
  bindEvents();
  renderPhase();
}

init();