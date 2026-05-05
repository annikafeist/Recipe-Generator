// ============================================
// ChefFamily AI - Conversational Cooking Assistant
// ============================================

// Data Layer
const profiles = [
  { 
    id: 1, 
    name: 'Papa', 
    age: 42, 
    emoji: '👨', 
    role: 'adult', 
    color: '#6366f1',
    preferences: [],
    spiceLevel: 'medium',
    mealType: 'dinner'
  },
  { 
    id: 2, 
    name: 'Mama', 
    age: 40, 
    emoji: '👩', 
    role: 'adult', 
    color: '#ec4899',
    preferences: [],
    spiceLevel: 'medium',
    mealType: 'dinner'
  },
  { 
    id: 3, 
    name: 'Lara', 
    age: 8, 
    emoji: '👧', 
    role: 'child', 
    color: '#f97316',
    preferences: [],
    spiceLevel: 'mild',
    mealType: 'dinner'
  },
  { 
    id: 4, 
    name: 'Ben', 
    age: 6, 
    emoji: '👦', 
    role: 'child', 
    color: '#06b6d4',
    preferences: [],
    spiceLevel: 'mild',
    mealType: 'dinner'
  },
];

// Dietary preferences and eating habits
const dietaryOptions = [
  { id: 'vegetarian', label: '🥗 Vegetarian', icon: '🥗' },
  { id: 'vegan', label: '🌱 Vegan', icon: '🌱' },
  { id: 'glutenfree', label: '🌾 Gluten-free', icon: '🌾' },
  { id: 'dairyfree', label: '🥛 Dairy-free', icon: '🥛' },
  { id: 'nutfree', label: '🥜 Nut-free', icon: '🥜' },
];

const spiceLevels = [
  { id: 'mild', label: '🟢 Mild', icon: '🟢' },
  { id: 'medium', label: '🟡 Medium', icon: '🟡' },
  { id: 'spicy', label: '🔴 Spicy', icon: '🔴' },
];

const mealTypes = [
  { id: 'breakfast', label: '🌅 Breakfast', icon: '🌅' },
  { id: 'lunch', label: '🍽️ Lunch', icon: '🍽️' },
  { id: 'dinner', label: '🌙 Dinner', icon: '🌙' },
  { id: 'snack', label: '🍿 Snack', icon: '🍿' },
];

const inventory = [
  { id: 1, name: 'Pasta', expiring: false, category: 'pantry' },
  { id: 2, name: 'Eggs', expiring: true, category: 'fridge' },
  { id: 3, name: 'Broccoli', expiring: true, category: 'fridge' },
  { id: 4, name: 'Tomatoes', expiring: false, category: 'pantry' },
  { id: 5, name: 'Cheese', expiring: true, category: 'fridge' },
  { id: 6, name: 'Rice', expiring: false, category: 'pantry' },
];

const recipes = [
  {
    id: 1,
    name: 'Rainbow Pasta Bowl',
    time: 15,
    difficulty: 'easy',
    ingredients: ['Pasta', 'Tomatoes', 'Cheese'],
    steps: ['Boil water', 'Cook pasta', 'Add tomato sauce', 'Top with cheese'],
  },
  {
    id: 2,
    name: 'Turbo Omelette',
    time: 10,
    difficulty: 'easy',
    ingredients: ['Eggs', 'Cheese'],
    steps: ['Whisk eggs', 'Heat pan', 'Pour eggs', 'Add cheese', 'Fold and serve'],
  },
  {
    id: 3,
    name: 'Broccoli Curry',
    time: 20,
    difficulty: 'medium',
    ingredients: ['Broccoli', 'Rice'],
    steps: ['Cook rice', 'Chop broccoli', 'Sauté broccoli', 'Add curry spices', 'Combine and serve'],
  },
];

// Global State
const state = {
  phase: 'welcome', // welcome, profile-select, preferences, listening, complete
  selectedProfile: null,
  conversation: [],
  inventoryKnown: false,
  preferredIngredients: [],
  selectedRecipe: null,
  cookingStep: 0,
  xp: 0,
};

// ============================================
// Speech Recognition & Synthesis
// ============================================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.continuous = false;
recognition.interimResults = false;
recognition.lang = 'en-US';

const synth = window.speechSynthesis;

function speak(text, callback) {
  if (synth.speaking) synth.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  
  // Adjust voice based on profile role
  if (state.selectedProfile && state.selectedProfile.role === 'child') {
    utterance.pitch = 1.3;
  }
  
  utterance.onend = callback || (() => {});
  synth.speak(utterance);
}

function listenForInput(callback) {
  const micBtn = document.getElementById('micBtn');
  if (micBtn) micBtn.classList.add('listening');
  
  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    callback(transcript.trim().toLowerCase());
  };
  
  recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error);
    callback('');
  };
  
  recognition.onend = () => {
    if (micBtn) micBtn.classList.remove('listening');
  };
  
  recognition.start();
}

// ============================================
// AI Conversation Engine (Mock)
// ============================================

function generateAIResponse(userInput, context = {}) {
  const profile = state.selectedProfile;
  const tone = profile.role === 'child' ? 'playful' : 'helpful';
  const prefsText = profile.preferences.length > 0 ? `your ${profile.preferences.join('/')} needs` : 'your dietary needs';
  
  // Detect intent from user input
  const lowerInput = userInput.toLowerCase();
  
  // Welcome/greeting responses
  if (lowerInput.includes('hi') || lowerInput.includes('hello') || state.phase === 'welcome') {
    const greeting = profile.role === 'child' 
      ? `Hey ${profile.name}! 👋 Ready to make something delicious today?`
      : `Hello ${profile.name}. Let's find something tasty to cook today. What sounds good?`;
    return greeting;
  }
  
  // Inventory-related
  if (lowerInput.includes('what') && (lowerInput.includes('have') || lowerInput.includes('ingredient'))) {
    const expiringItems = inventory.filter(i => i.expiring).map(i => i.name).join(', ');
    const response = profile.role === 'child'
      ? `You have ${expiringItems} that need to be used soon! What else can you find?`
      : `You have ${expiringItems} that should be used soon. Any other ingredients available?`;
    return response;
  }
  
  // Recipe suggestion
  if (lowerInput.includes('recipe') || lowerInput.includes('cook') || lowerInput.includes('hungry')) {
    const suggestedRecipe = recipes[Math.floor(Math.random() * recipes.length)];
    const prefNote = profile.preferences.length > 0 ? ` respecting your preferences` : '';
    const response = profile.role === 'child'
      ? `Ooh! How about we make ${suggestedRecipe.name}${prefNote}? It takes about ${suggestedRecipe.time} minutes and is super fun! 🎉`
      : `I'd recommend ${suggestedRecipe.name}${prefNote}. It takes ${suggestedRecipe.time} minutes and matches your ${profile.spiceLevel} spice preference.`;
    return response;
  }
  
  // Time-based
  if (lowerInput.includes('time') || lowerInput.includes('quick') || lowerInput.includes('fast')) {
    const quickRecipes = recipes.filter(r => r.time <= 15);
    const recipe = quickRecipes[0];
    return profile.role === 'child'
      ? `Quick choice! ${recipe.name} is ready in ${recipe.time} minutes. Shall we start?`
      : `For quick cooking, I suggest ${recipe.name} (${recipe.time} minutes).`;
  }
  
  // Preference/like responses
  if (lowerInput.includes('like') || lowerInput.includes('prefer')) {
    const response = profile.role === 'child'
      ? `Nice taste! Let me remember that. Any other favorites?`
      : `Got it. I'll keep that in mind for recommendations.`;
    return response;
  }
  
  // Start cooking
  if (lowerInput.includes('start') || lowerInput.includes('let') || lowerInput.includes('go')) {
    const recipe = state.selectedRecipe || recipes[0];
    return profile.role === 'child'
      ? `Awesome! Let's make ${recipe.name}! First step: ${recipe.steps[0]} Let me know when you're ready!`
      : `Perfect. Let's begin with ${recipe.name}. Step 1: ${recipe.steps[0]}`;
  }
  
  // Next step in cooking
  if (lowerInput.includes('next') || lowerInput.includes('done') || lowerInput.includes('finished')) {
    const recipe = state.selectedRecipe || recipes[0];
    if (state.cookingStep < recipe.steps.length - 1) {
      state.cookingStep++;
      return profile.role === 'child'
        ? `Great job! Now: ${recipe.steps[state.cookingStep]} 👍`
        : `Excellent. Step ${state.cookingStep + 1}: ${recipe.steps[state.cookingStep]}`;
    } else {
      state.xp += 50;
      return profile.role === 'child'
        ? `🎉 You did it! You've earned 50 XP! Want to make something else?`
        : `Congratulations! You've earned 50 XP. Another recipe?`;
    }
  }
  
  // Help/confused
  if (lowerInput.includes('help') || lowerInput.includes('what') || lowerInput.includes('how')) {
    return profile.role === 'child'
      ? `I can help you find recipes, guide you through cooking, and make it fun! Just tell me what you want.`
      : `I can help you find recipes based on time and ingredients, guide you through steps, and track your XP.`;
  }
  
  // Default fallback
  const fallbacks = [
    profile.role === 'child' 
      ? `That sounds cool! Can you tell me more?` 
      : `Understood. Can you provide more details?`,
    profile.role === 'child'
      ? `Hmm, tell me something about cooking or your ingredients!`
      : `I didn't quite catch that. Try asking about recipes or ingredients.`,
  ];
  
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

// ============================================
// UI Rendering
// ============================================

function renderPhaseContent() {
  const phaseContent = document.getElementById('phaseContent');
  
  if (!phaseContent) return;
  
  if (state.phase === 'welcome') {
    renderWelcome(phaseContent);
  } else if (state.phase === 'profile-select') {
    renderProfileSelect(phaseContent);
  } else if (state.phase === 'preferences') {
    renderPreferences(phaseContent);
  } else if (state.phase === 'listening') {
    renderConversation(phaseContent);
  } else if (state.phase === 'complete') {
    renderComplete(phaseContent);
  }
}

function renderWelcome(container) {
  container.innerHTML = `
    <div class="phase-block">
      <h3>Welcome to ChefFamily AI</h3>
      <p>Your personal AI cooking assistant is ready to help you create amazing dishes!</p>
      <p style="margin-top: 1.5rem; color: var(--muted);">This AI will:</p>
      <ul style="margin-top: 0.5rem; color: var(--text); line-height: 1.8;">
        <li>🎯 Ask what you'd like to cook</li>
        <li>📋 Check your kitchen inventory</li>
        <li>🗣️ Guide you through each step with your voice</li>
        <li>⭐ Reward you with XP for each dish</li>
      </ul>
      <p style="margin-top: 1.5rem; color: var(--muted); font-size: 0.9rem;">Choose your profile to begin →</p>
    </div>
  `;
  
  document.getElementById('nextBtn').textContent = 'Continue';
  document.getElementById('backBtn').style.display = 'none';
}

function renderProfileSelect(container) {
  const profilesHTML = profiles
    .map(
      (profile) =>
        `<div class="profile-card" data-profile-id="${profile.id}">
          <span class="profile-emoji">${profile.emoji}</span>
          <strong>${profile.name}</strong>
          <span class="profile-meta">${profile.age} years</span>
        </div>`
    )
    .join('');
  
  container.innerHTML = `
    <div class="phase-block">
      <h3>Who's cooking today?</h3>
      <div class="profile-grid">${profilesHTML}</div>
    </div>
  `;
  
  document.getElementById('nextBtn').textContent = 'Continue';
  document.getElementById('nextBtn').disabled = !state.selectedProfile;
  document.getElementById('backBtn').style.display = 'inline-block';
  
  // Bind profile selection
  container.querySelectorAll('.profile-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      const profileId = parseInt(e.currentTarget.dataset.profileId);
      state.selectedProfile = profiles.find((p) => p.id === profileId);
      
      // Update UI
      container.querySelectorAll('.profile-card').forEach((c) => c.classList.remove('active'));
      e.currentTarget.classList.add('active');
      document.getElementById('nextBtn').disabled = false;
    });
  });
}

function renderPreferences(container) {
  if (!state.selectedProfile) return;
  
  const profile = state.selectedProfile;
  
  // Dietary preferences
  const dietaryHTML = dietaryOptions
    .map(
      (option) =>
        `<button class="preference-chip ${profile.preferences.includes(option.id) ? 'active' : ''}" data-preference="${option.id}">
          ${option.icon} ${option.label}
        </button>`
    )
    .join('');
  
  // Spice levels
  const spiceHTML = spiceLevels
    .map(
      (level) =>
        `<button class="preference-chip ${profile.spiceLevel === level.id ? 'active' : ''}" data-spice="${level.id}">
          ${level.icon} ${level.label}
        </button>`
    )
    .join('');
  
  // Meal types
  const mealHTML = mealTypes
    .map(
      (meal) =>
        `<button class="preference-chip ${profile.mealType === meal.id ? 'active' : ''}" data-meal="${meal.id}">
          ${meal.icon} ${meal.label}
        </button>`
    )
    .join('');
  
  container.innerHTML = `
    <div class="phase-block">
      <h3>${profile.emoji} ${profile.name}'s Preferences</h3>
      
      <div style="margin-top: 1.5rem;">
        <h4 style="margin-bottom: 0.8rem; color: var(--accent-2);">Dietary Preferences</h4>
        <div class="preference-row">${dietaryHTML}</div>
      </div>
      
      <div style="margin-top: 1.5rem;">
        <h4 style="margin-bottom: 0.8rem; color: var(--accent-2);">Spice Level</h4>
        <div class="preference-row">${spiceHTML}</div>
      </div>
      
      <div style="margin-top: 1.5rem;">
        <h4 style="margin-bottom: 0.8rem; color: var(--accent-2);">Meal Type</h4>
        <div class="preference-row">${mealHTML}</div>
      </div>
      
      <p style="margin-top: 2rem; color: var(--muted); font-size: 0.9rem;">These help me suggest recipes you'll love! ✨</p>
    </div>
  `;
  
  document.getElementById('nextBtn').textContent = 'Start Cooking';
  document.getElementById('backBtn').style.display = 'inline-block';
  
  // Bind preference selection
  container.querySelectorAll('[data-preference]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const prefId = e.currentTarget.dataset.preference;
      if (profile.preferences.includes(prefId)) {
        profile.preferences = profile.preferences.filter(p => p !== prefId);
      } else {
        profile.preferences.push(prefId);
      }
      renderPreferences(container);
    });
  });
  
  container.querySelectorAll('[data-spice]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      profile.spiceLevel = e.currentTarget.dataset.spice;
      renderPreferences(container);
    });
  });
  
  container.querySelectorAll('[data-meal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      profile.mealType = e.currentTarget.dataset.meal;
      renderPreferences(container);
    });
  });
}

function renderConversation(container) {
  const conversationHTML = state.conversation
    .map(
      (msg) =>
        `<div class="message message-${msg.sender}">
          <p>${msg.text}</p>
          <span class="message-time">${msg.time}</span>
        </div>`
    )
    .join('');
  
  container.innerHTML = `
    <div class="chat-container">
      <div class="messages">${conversationHTML}</div>
      <div class="input-area">
        <button class="primary" id="micBtn" title="Click to talk or press and hold">🎤 Speak</button>
        <p style="margin-top: 0.5rem; color: var(--muted); font-size: 0.85rem;">Click the microphone and speak naturally</p>
      </div>
    </div>
  `;
  
  // Auto-scroll to latest message
  const messagesDiv = container.querySelector('.messages');
  if (messagesDiv) {
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }
  
  // Bind microphone
  const micBtn = document.getElementById('micBtn');
  if (micBtn) {
    micBtn.addEventListener('click', () => {
      listenForInput((transcript) => {
        if (transcript) {
          addMessage('user', transcript);
          const aiResponse = generateAIResponse(transcript);
          addMessage('ai', aiResponse);
          
          // Speak the response after a brief delay
          setTimeout(() => {
            speak(aiResponse, () => {
              // Ready for next input
            });
          }, 500);
        }
      });
    });
  }
  
  document.getElementById('nextBtn').textContent = 'End Cooking';
  document.getElementById('nextBtn').style.display = 'inline-block';
  document.getElementById('backBtn').style.display = 'none';
}

function renderComplete(container) {
  const profile = state.selectedProfile;
  container.innerHTML = `
    <div class="phase-block">
      <h3>🎉 Cooking Complete!</h3>
      <p style="margin-top: 1rem;">You earned <strong>${state.xp} XP</strong> today, ${profile.name}!</p>
      <div class="stats-grid" style="margin-top: 2rem;">
        <div class="stat-box">
          <strong>${state.xp}</strong>
          <span>Total XP</span>
        </div>
        <div class="stat-box">
          <strong>${state.conversation.length}</strong>
          <span>Messages</span>
        </div>
      </div>
      <p style="margin-top: 2rem; color: var(--muted);">Great job! Want to make something else?</p>
    </div>
  `;
  
  document.getElementById('nextBtn').textContent = 'Cook Again';
  document.getElementById('backBtn').style.display = 'none';
}

// ============================================
// Message Management
// ============================================

function addMessage(sender, text) {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  
  state.conversation.push({
    sender,
    text,
    time,
  });
  
  renderPhaseContent();
}

// ============================================
// Event Binding
// ============================================

function bindEvents() {
  const nextBtn = document.getElementById('nextBtn');
  const backBtn = document.getElementById('backBtn');
  
  nextBtn?.addEventListener('click', () => {
    if (state.phase === 'welcome') {
      state.phase = 'profile-select';
    } else if (state.phase === 'profile-select' && state.selectedProfile) {
      state.phase = 'preferences';
    } else if (state.phase === 'preferences' && state.selectedProfile) {
      state.phase = 'listening';
      state.conversation = [];
      
      // Initial greeting from AI (now considering preferences)
      const profile = state.selectedProfile;
      const prefStr = profile.preferences.length > 0 ? `I see you prefer ${profile.preferences.join(' and ')}. ` : '';
      const greeting = profile.role === 'child'
        ? `Hi ${profile.name}! ${prefStr}What would you like to make today? 🍳`
        : `Hello ${profile.name}. ${prefStr}What can I help you cook today?`;
      
      addMessage('ai', greeting);
      
      // Speak the greeting
      setTimeout(() => {
        speak(greeting);
      }, 500);
    } else if (state.phase === 'listening') {
      state.phase = 'complete';
    } else if (state.phase === 'complete') {
      state.phase = 'profile-select';
      state.selectedProfile = null;
      state.conversation = [];
      state.xp = 0;
      state.cookingStep = 0;
    }
    
    updateUI();
    renderPhaseContent();
  });
  
  backBtn?.addEventListener('click', () => {
    if (state.phase === 'profile-select') {
      state.phase = 'welcome';
      state.selectedProfile = null;
    } else if (state.phase === 'preferences') {
      state.phase = 'profile-select';
    } else if (state.phase === 'listening') {
      state.phase = 'preferences';
      state.conversation = [];
    }
    
    updateUI();
    renderPhaseContent();
  });
}

// ============================================
// UI Update
// ============================================

function updateUI() {
  const phaseKicker = document.getElementById('phaseKicker');
  const phaseTitle = document.getElementById('phaseTitle');
  const profileState = document.getElementById('profileState');
  const phaseState = document.getElementById('phaseState');
  const uiMode = document.getElementById('uiMode');
  const heroStatus = document.getElementById('heroStatus');
  
  const phaseTitles = {
    welcome: 'Welcome',
    'profile-select': 'Choose Your Profile',
    preferences: 'Set Your Preferences',
    listening: 'Cooking Conversation',
    complete: 'Complete!',
  };
  
  if (phaseTitle) phaseTitle.textContent = phaseTitles[state.phase] || 'ChefFamily AI';
  if (phaseKicker) phaseKicker.textContent = `Phase: ${state.phase}`;
  if (profileState) {
    profileState.textContent = state.selectedProfile ? state.selectedProfile.name : 'No profile';
  }
  if (phaseState) phaseState.textContent = phaseTitles[state.phase] || 'Ready';
  if (uiMode && state.selectedProfile) {
    uiMode.textContent = state.selectedProfile.role === 'child' ? 'Child-friendly' : 'Adult mode';
  }
  if (heroStatus) {
    if (state.phase === 'preferences') {
      heroStatus.textContent = `Customizing for ${state.selectedProfile?.name}...`;
    } else if (state.phase === 'listening') {
      heroStatus.textContent = `Talking with ${state.selectedProfile?.name}...`;
    } else if (state.phase === 'complete') {
      heroStatus.textContent = `${state.xp} XP earned!`;
    } else {
      heroStatus.textContent = 'Ready for a cooking adventure.';
    }
  }
}

// ============================================
// Initialization
// ============================================

function init() {
  renderPhaseContent();
  bindEvents();
  updateUI();
}

document.addEventListener('DOMContentLoaded', init);
