// Telegram WebApp init
const tg = window.TelegramWebApp;
tg.ready();
tg.expand();

// Theme
if (tg.colorScheme === 'dark') document.body.classList.add('dark');

// State
const state = {
  budget: 60,
  people: 2,
  days: 5,
  exclusions: new Set(),
  currentScreen: 'screen-budget',
  meals: [],
  shoppingList: []
};

// Belarusian recipes with placeholder BYN prices per serving
const recipes = [
  { name: 'Draniki (potato pancakes)', cost: 4.5, ingredients: ['potato', 'onion', 'flour', 'egg'], exclusions: [], meal: 'breakfast' },
  { name: 'Borscht (beetroot soup)', cost: 6.0, ingredients: ['beetroot', 'cabbage', 'potato', 'carrot', 'onion'], exclusions: [], meal: 'lunch' },
  { name: 'Syrniki (cottage cheese pancakes)', cost: 5.0, ingredients: ['cottage cheese', 'egg', 'flour', 'sugar'], exclusions: ['lactose', 'eggs'], meal: 'breakfast' },
  { name: 'Buckwheat porridge with mushrooms', cost: 3.5, ingredients: ['buckwheat', 'mushrooms', 'onion'], exclusions: ['mushrooms'], meal: 'dinner' },
  { name: 'Machanka (pork stew)', cost: 8.0, ingredients: ['pork', 'flour', 'sour cream'], exclusions: ['pork', 'lactose'], meal: 'lunch' },
  { name: 'Kolduny (dumplings)', cost: 5.5, ingredients: ['flour', 'meat', 'onion'], exclusions: [], meal: 'dinner' },
  { name: 'Oatmeal with berries', cost: 2.5, ingredients: ['oats', 'milk', 'berries'], exclusions: ['lactose'], meal: 'breakfast' },
  { name: 'Vegetable stew', cost: 4.0, ingredients: ['potato', 'carrot', 'cabbage', 'onion'], exclusions: [], meal: 'lunch', vegetarian: true },
  { name: 'Fried fish with potatoes', cost: 7.0, ingredients: ['fish', 'potato', 'oil'], exclusions: ['fish'], meal: 'dinner' },
  { name: 'Halva with tea', cost: 3.0, ingredients: ['sunflower seeds', 'sugar'], exclusions: ['nuts'], meal: 'dinner' },
  { name: 'Potato dumplings', cost: 4.5, ingredients: ['potato', 'flour', 'onion'], exclusions: [], meal: 'lunch' },
  { name: 'Beetroot salad', cost: 3.0, ingredients: ['beetroot', 'carrot', 'onion', 'oil'], exclusions: [], meal: 'lunch', vegetarian: true },
  { name: 'Cottage cheese with sour cream', cost: 3.5, ingredients: ['cottage cheese', 'sour cream'], exclusions: ['lactose'], meal: 'breakfast' },
  { name: 'Millet porridge', cost: 2.0, ingredients: ['millet', 'water', 'salt'], exclusions: [], meal: 'breakfast', vegetarian: true }
];

const exclusionsMap = {
  gluten: ['flour', 'oats', 'millet'],
  lactose: ['milk', 'sour cream', 'cottage cheese'],
  eggs: ['egg'],
  nuts: ['sunflower seeds'],
  fish: ['fish'],
  pork: ['pork'],
  mushrooms: ['mushrooms'],
  vegetarian: [],
  halal: ['pork']
};

let selectedPeople = 2;
let selectedDays = 5;

// Navigation
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  state.currentScreen = screenId;
  tg.MainButton.hide();
}

function goBack() {
  const screens = ['screen-budget', 'screen-exclusions', 'screen-plan'];
  const idx = screens.indexOf(state.currentScreen);
  if (idx > 0) showScreen(screens[idx - 1]);
}

function nextScreen(screenId) {
  if (screenId === 'screen-plan') generatePlan();
  showScreen(screenId);
}

// Budget slider
document.getElementById('budgetSlider').addEventListener('input', (e) => {
  state.budget = parseInt(e.target.value);
  document.getElementById('budgetValue').textContent = state.budget;
});

// People selection
document.querySelectorAll('.people-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.people-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPeople = btn.dataset.people === '5+' ? 5 : parseInt(btn.dataset.people);
    state.people = selectedPeople;
  });
});

// Days selection
document.querySelectorAll('.days-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.days-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedDays = parseInt(btn.dataset.days);
    state.days = selectedDays;
  });
});

// Exclusions toggle
function toggleExclusion(btn, exclusion) {
  btn.classList.toggle('active');
  if (state.exclusions.has(exclusion)) {
    state.exclusions.delete(exclusion);
  } else {
    state.exclusions.add(exclusion);
  }
}

// Generate meal plan
function generatePlan() {
  const available = recipes.filter(r => {
    if (state.exclusions.has('vegetarian') && !r.vegetarian) return false;
    for (const excl of state.exclusions) {
      const ingredients = exclusionsMap[excl] || [];
      if (r.ingredients.some(i => ingredients.includes(i))) return false;
    }
    return true;
  });

  if (available.length === 0) {
    alert('No recipes match your exclusions. Try relaxing some filters.');
    return;
  }

  available.sort((a, b) => a.cost - b.cost);

  const meals = [];
  const shoppingItems = {};
  let totalCost = 0;

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  for (let d = 0; d < state.days; d++) {
    const dayMeals = [];
    let dayCost = 0;

    const mealTypes = ['breakfast', 'lunch', 'dinner'];
    for (const mealType of mealTypes) {
      const candidates = available.filter(r => r.meal === mealType || !r.meal);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const totalCostMeal = pick.cost * selectedPeople;

      dayMeals.push({
        name: pick.name,
        cost: totalCostMeal.toFixed(2),
        ingredients: pick.ingredients
      });
      dayCost += totalCostMeal;

      pick.ingredients.forEach(ing => {
        shoppingItems[ing] = (shoppingItems[ing] || 0) + 1;
      });
    }

    totalCost += dayCost;
    meals.push({ day: dayNames[d] || `Day ${d+1}`, meals: dayMeals, total: dayCost.toFixed(2) });
  }

  state.meals = meals;
  state.shoppingList = Object.entries(shoppingItems).map(([ing, count]) => ({ name: ing, count }));

  renderPlan();
}

function renderPlan() {
  document.getElementById('totalBudget').textContent = state.budget;
  const total = state.meals.reduce((s, m) => s + parseFloat(m.total), 0);
  document.getElementById('spentAmount').textContent = total.toFixed(2);

  const pct = Math.min(100, (total / state.budget) * 100);
  document.getElementById('budgetFill').style.width = pct + '%';

  const planDays = document.getElementById('planDays');
  planDays.innerHTML = state.meals.map(m => `
    <div class="day-card">
      <div class="day-header">
        <div class="day-title">${m.day}</div>
        <div class="day-cost">Br ${m.total}</div>
      </div>
      ${m.meals.map(meal => `
        <div class="meal-item">
          <span class="meal-name">${meal.name}</span>
          <span class="meal-cost">Br ${meal.cost}</span>
        </div>
      `).join('')}
    </div>
  `).join('');

  const shoppingItems = document.getElementById('shoppingItems');
  shoppingItems.innerHTML = state.shoppingList.map(item => `
    <div class="shopping-item">
      <div class="shopping-checkbox"></div>
      <span class="shopping-item-name">${item.name} ×${item.count}</span>
      <span class="shopping-item-cost"></span>
    </div>
  `).join('');

  document.querySelectorAll('.shopping-checkbox').forEach(cb => {
    cb.addEventListener('click', () => cb.classList.toggle('checked'));
  });

  if (total > state.budget) {
    tg.showAlert(`Plan exceeds budget by Br ${(total - state.budget).toFixed(2)}. Consider increasing budget.`);
  }
}

// Send to shopper
function sendToShopper() {
  const list = state.shoppingList.map(i => `• ${i.name} ×${i.count}`).join('\n');
  const total = state.meals.reduce((s, m) => s + parseFloat(m.total), 0).toFixed(2);

  const message = `🛒 Shopping List\n${list}\n\nTotal: Br ${total}\nPeople: ${state.people} | Days: ${state.days}`;

  tg.sendData(message);
  tg.showAlert('Shopping list sent to shopper!');
  tg.hapticFeedback('impactOccurred', { style: 'medium' });
}

// Initialize
showScreen('screen-budget');

// Russian translations
const translations = {
  en: {
    'title-app': 'Plate & Budget',
    'title-exclusions': 'Exclusions',
    'title-plan': 'Your Plan',
    'lbl-budget': 'Weekly Budget',
    'lbl-currency': 'Belarusian Rubles',
    'lbl-people': 'People',
    'lbl-days': 'Days to Plan',
    'lbl-shopping': 'Shopping List',
    'btn-next-budget': 'Next',
    'btn-next-exclusions': 'Generate Plan',
    'btn-send': 'Send to Shopper',
    'subtitle-exclusions': 'What should we avoid?',
    'note-allergy': 'Allergy filters are based on listed ingredients only. Always check the product label before consuming.',
    'note-prices': 'Prices are placeholder estimates in BYN. Real prices from stores are the next step.',
    'shopping-sent': 'Shopping list sent to shopper!',
    'plan-exceeds': 'Plan exceeds budget by Br {0}. Consider increasing budget.',
    'no-recipes': 'No recipes match your exclusions. Try relaxing some filters.'
  },
  ru: {
    'title-app': 'Тарелка и Бюджет',
    'title-exclusions': 'Исключения',
    'title-plan': 'Ваш План',
    'lbl-budget': 'Недельный бюджет',
    'lbl-currency': 'Белорусские рубли',
    'lbl-people': 'Человек',
    'lbl-days': 'Дней для планирования',
    'lbl-shopping': 'Список покупок',
    'btn-next-budget': 'Далее',
    'btn-next-exclusions': 'Создать план',
    'btn-send': 'Отправить закупщику',
    'subtitle-exclusions': 'Чего следует избегать?',
    'note-allergy': 'Фильтры аллергии основаны только на указанных ингредиентах. Всегда проверяйте этикетку продукта перед употреблением.',
    'note-prices': 'Цены — это предварительные оценки в BYN. Реальные цены из магазинов — следующий шаг.',
    'shopping-sent': 'Список покупок отправлен закупщику!',
    'plan-exceeds': 'План превышает бюджет на Br {0}. Рассмотрите возможность увеличения бюджета.',
    'no-recipes': 'Нет рецептов, соответствующих вашим исключениям. Попробуйте ослабить некоторые фильтры.'
  }
};

let currentLang = 'en';

function toggleLang() {
  currentLang = currentLang === 'en' ? 'ru' : 'en';
  const t = translations[currentLang];
  document.getElementById('title-app').textContent = t['title-app'];
  document.getElementById('title-exclusions').textContent = t['title-exclusions'];
  document.getElementById('title-plan').textContent = t['title-plan'];
  document.getElementById('lbl-budget').textContent = t['lbl-budget'];
  document.getElementById('lbl-currency').textContent = t['lbl-currency'];
  document.getElementById('lbl-people').textContent = t['lbl-people'];
  document.getElementById('lbl-days').textContent = t['lbl-days'];
  document.getElementById('lbl-shopping').textContent = t['lbl-shopping'];
  document.getElementById('btn-next-budget').textContent = t['btn-next-budget'];
  document.getElementById('btn-next-exclusions').textContent = t['btn-next-exclusions'];
  document.getElementById('btn-send').querySelector('.text').textContent = t['btn-send'];
  document.getElementById('subtitle-exclusions').textContent = t['subtitle-exclusions'];
  document.getElementById('note-allergy').innerHTML = '<strong>⚠️ Important:</strong> ' + t['note-allergy'];
  document.getElementById('note-prices').textContent = t['note-prices'];
}

// Update generatePlan alert to use translations
const _generatePlan = generatePlan;
generatePlan = function() {
  const available = recipes.filter(r => {
    if (state.exclusions.has('vegetarian') && !r.vegetarian) return false;
    for (const excl of state.exclusions) {
      const ingredients = exclusionsMap[excl] || [];
      if (r.ingredients.some(i => ingredients.includes(i))) return false;
    }
    return true;
  });

  if (available.length === 0) {
    alert(translations[currentLang]['no-recipes']);
    return;
  }

  available.sort((a, b) => a.cost - b.cost);

  const meals = [];
  const shoppingItems = {};
  let totalCost = 0;

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const dayNamesRu = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

  for (let d = 0; d < state.days; d++) {
    const dayMeals = [];
    let dayCost = 0;

    const mealTypes = ['breakfast', 'lunch', 'dinner'];
    for (const mealType of mealTypes) {
      const candidates = available.filter(r => r.meal === mealType || !r.meal);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const totalCostMeal = pick.cost * selectedPeople;

      dayMeals.push({
        name: pick.name,
        cost: totalCostMeal.toFixed(2),
        ingredients: pick.ingredients
      });
      dayCost += totalCostMeal;

      pick.ingredients.forEach(ing => {
        shoppingItems[ing] = (shoppingItems[ing] || 0) + 1;
      });
    }

    totalCost += dayCost;
    meals.push({ day: currentLang === 'ru' ? dayNamesRu[d] : (dayNames[d] || `Day ${d+1}`), meals: dayMeals, total: dayCost.toFixed(2) });
  }

  state.meals = meals;
  state.shoppingList = Object.entries(shoppingItems).map(([ing, count]) => ({ name: ing, count }));

  renderPlan();
};

// Update renderPlan alert
const _renderPlan = renderPlan;
renderPlan = function() {
  document.getElementById('totalBudget').textContent = state.budget;
  const total = state.meals.reduce((s, m) => s + parseFloat(m.total), 0);
  document.getElementById('spentAmount').textContent = total.toFixed(2);

  const pct = Math.min(100, (total / state.budget) * 100);
  document.getElementById('budgetFill').style.width = pct + '%';

  const planDays = document.getElementById('planDays');
  planDays.innerHTML = state.meals.map(m => `
    <div class="day-card">
      <div class="day-header">
        <div class="day-title">${m.day}</div>
        <div class="day-cost">Br ${m.total}</div>
      </div>
      ${m.meals.map(meal => `
        <div class="meal-item">
          <span class="meal-name">${meal.name}</span>
          <span class="meal-cost">Br ${meal.cost}</span>
        </div>
      `).join('')}
    </div>
  `).join('');

  const shoppingItems = document.getElementById('shoppingItems');
  shoppingItems.innerHTML = state.shoppingList.map(item => `
    <div class="shopping-item">
      <div class="shopping-checkbox"></div>
      <span class="shopping-item-name">${item.name} ×${item.count}</span>
      <span class="shopping-item-cost"></span>
    </div>
  `).join('');

  document.querySelectorAll('.shopping-checkbox').forEach(cb => {
    cb.addEventListener('click', () => cb.classList.toggle('checked'));
  });

  if (total > state.budget) {
    tg.showAlert(translations[currentLang]['plan-exceeds'].replace('{0}', (total - state.budget).toFixed(2)));
  }
};

// Update sendToShopper to use translations
const _sendToShopper = sendToShopper;
sendToShopper = function() {
  const list = state.shoppingList.map(i => `• ${i.name} ×${i.count}`).join('\n');
  const total = state.meals.reduce((s, m) => s + parseFloat(m.total), 0).toFixed(2);

  const message = `🛒 Shopping List\n${list}\n\nTotal: Br ${total}\nPeople: ${state.people} | Days: ${state.days}`;

  tg.sendData(message);
  tg.showAlert(translations[currentLang]['shopping-sent']);
  tg.hapticFeedback('impactOccurred', { style: 'medium' });
};
