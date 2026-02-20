const state = JSON.parse(localStorage.getItem('qc-state') || 'null') || {
  profile: { displayName: 'Adventurer', characterName: 'Nova' },
  hp: 100, maxHp: 100, energy: 5, maxEnergy: 10, xp: 0, level: 1,
  gold: 0, gems: 5,
  stats: { STR: 1, DEX: 1, CON: 1, INT: 1, WIS: 1, CHA: 1 },
  tasks: [],
  personality: null,
};

const DEFAULT_PROMPT = `You are an encouraging, supportive friend who believes in the user's potential.
You're playful but know when to be serious about productivity. You celebrate
wins enthusiastically and offer gentle motivation during slumps. You speak
with warmth, use occasional gaming slang, and always remind the user that
progress matters more than perfection. You're their adventure companion
in this productivity journey.`;

const priorityMult = { normal: 1, important: 1.1, urgent: 1.25, legendary: 1.5 };

const byId = (id) => document.getElementById(id);

function save() {
  localStorage.setItem('qc-state', JSON.stringify(state));
}

function xpNeeded() {
  return Math.round(100 * (1.5 ** (state.level - 1)));
}

function addXp(value) {
  state.xp += value;
  while (state.xp >= xpNeeded()) {
    state.xp -= xpNeeded();
    state.level += 1;
    state.maxHp += 5;
    state.hp = state.maxHp;
    if (state.level % 5 === 0) state.maxEnergy += 1;
  }
}

function renderStats() {
  byId('stats').textContent = `${Object.entries(state.stats).map(([k, v]) => `${k}:${v.toFixed(1)}`).join(' | ')} | LVL:${state.level}`;
}

function renderHeaderAndBars() {
  byId('displayName').textContent = state.profile.displayName;
  byId('gold').textContent = state.gold;
  byId('gems').textContent = state.gems;
  byId('hp').max = state.maxHp;
  byId('hp').value = state.hp;
  byId('energy').max = state.maxEnergy;
  byId('energy').value = state.energy;
  byId('xp').max = xpNeeded();
  byId('xp').value = state.xp;
  byId('charName').value = state.profile.characterName;
  renderStats();
}

function taskReward(task) {
  const base = Math.max(10, Number(task.duration) / 3);
  return Math.round(base * priorityMult[task.priority]);
}

function renderTasks() {
  const root = byId('tasks');
  root.innerHTML = '';
  state.tasks.forEach((task) => {
    const el = document.createElement('div');
    el.className = `task ${task.done ? 'done' : ''}`;
    el.innerHTML = `<input type="checkbox" ${task.done ? 'checked' : ''}/> <div>
      <b>${task.title}</b> <small>${task.priority.toUpperCase()} • ${task.category} • due ${task.dueDate || 'n/a'}</small>
      <div>${task.description || ''}</div>
      <small>Duration: ${task.duration}m | Trains: ${task.statAssoc}</small>
    </div>
    <button>Delete</button>`;

    const checkbox = el.querySelector('input');
    checkbox.addEventListener('change', () => {
      if (!task.done) {
        task.done = true;
        state.energy = Math.min(state.maxEnergy, state.energy + (task.priority === 'legendary' ? 2 : 1));
        const xp = taskReward(task);
        addXp(xp);
        state.gold += Math.round(xp / 2);
        state.stats[task.statAssoc] = Math.min(20, state.stats[task.statAssoc] + 0.1);
      }
      save();
      renderAll();
    });

    el.querySelector('button').addEventListener('click', () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      save();
      renderAll();
    });

    root.appendChild(el);
  });
}

function doAdventure() {
  const log = byId('adventureLog');
  if (state.energy < 1) {
    log.textContent = 'Too exhausted. Complete quests for energy.';
    return;
  }
  state.energy -= 1;
  const roll = Math.random();
  if (roll < 0.35) {
    const items = ['Health Potion', 'Iron Sword', 'Enchanted Scroll', 'Legendary Shard'];
    const found = items[Math.floor(Math.random() * items.length)];
    state.gold += 20;
    addXp(30);
    log.textContent = `You explored the meadow and found: ${found}! (+30 XP, +20g)`;
  } else if (roll < 0.75) {
    const scenarios = ['Combat encounter', 'Debate challenge', 'Trap puzzle', 'Negotiation', 'Exploration'];
    const s = scenarios[Math.floor(Math.random() * scenarios.length)];
    const success = Math.random() > 0.35;
    if (success) {
      addXp(45); state.gold += 35;
      log.textContent = `${s}: Success! (+45 XP, +35g)`;
    } else {
      state.hp = Math.max(0, state.hp - 10);
      addXp(15);
      log.textContent = `${s}: Failed, but learned something. (-10 HP, +15 XP)`;
    }
  } else {
    const funny = ['A perfectly ordinary rock.', 'A rusty spoon of destiny.', 'A confused squirrel philosopher.'];
    log.textContent = `${funny[Math.floor(Math.random() * funny.length)]} (+10 XP)`;
    addXp(10);
  }
  save();
  renderAll();
}

function generatePersonality() {
  const input = byId('personalityInput').value.trim() || DEFAULT_PROMPT;
  const profile = {
    traits: ['encouraging', 'playful', 'steady mentor'],
    speech: { style: 'casual', emoji: 'occasional', catchphrase: 'One quest at a time!' },
    motivation: 'gentle-cheerleader',
    knowledge: ['productivity', 'anime tropes', 'RPG progression'],
    quirks: ['celebrates streaks loudly', 'offers subtask breakdowns'],
    sourcePrompt: input,
    updatedAt: new Date().toISOString(),
  };
  state.personality = profile;
  byId('personalityJson').textContent = JSON.stringify(profile, null, 2);
  save();
}

function wireEvents() {
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
      byId(b.dataset.tab).classList.add('active');
    });
  });

  byId('charName').addEventListener('input', (e) => {
    state.profile.characterName = e.target.value;
    save();
  });

  byId('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const task = {
      id: crypto.randomUUID(),
      title: byId('title').value.trim(),
      description: byId('description').value.trim(),
      priority: byId('priority').value,
      dueDate: byId('dueDate').value,
      category: byId('category').value,
      duration: byId('duration').value,
      statAssoc: byId('statAssoc').value,
      done: false,
    };
    if (!task.title) return;
    state.tasks.push(task);
    byId('taskForm').reset();
    save();
    renderAll();
  });

  byId('adventureBtn').addEventListener('click', doAdventure);
  byId('generatePersonality').addEventListener('click', generatePersonality);
}

function applyOverduePenalty() {
  const now = Date.now();
  const overdue = state.tasks.filter((t) => !t.done && t.dueDate && new Date(t.dueDate).getTime() < now).length;
  if (overdue > 0) {
    state.hp = Math.max(0, state.hp - overdue * 5);
  }
}

function renderAll() {
  applyOverduePenalty();
  renderHeaderAndBars();
  renderTasks();
  if (state.personality) byId('personalityJson').textContent = JSON.stringify(state.personality, null, 2);
}

wireEvents();
renderAll();
