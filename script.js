(function () {
  const factEl = document.getElementById('fact');
  const sourceEl = document.getElementById('source');
  const newBtn = document.getElementById('new-fact');
  const tweetLink = document.getElementById('tweet-fact');
  const favoriteBtn = document.getElementById('favorite-toggle');
  const favoritesListEl = document.getElementById('favorites-list');
  const clearFavoritesBtn = document.getElementById('clear-favorites');
  const categorySelect = document.getElementById('category');

  const fallbackFacts = [
    'Honey never spoils. Archaeologists have found pots of honey in ancient tombs that are over 3,000 years old and still edible.',
    'Bananas are berries, but strawberries are not.',
    'Octopuses have three hearts and blue blood.',
    'A day on Venus is longer than its year.',
    'Wombat poop is cube-shaped to keep it from rolling away.',
    'There are more stars in the universe than grains of sand on Earth.',
    'Hot water can freeze faster than cold water — called the Mpemba effect.',
    'Cats have fewer toes on their back paws (four) than on their front (five).',
    'The Eiffel Tower grows taller in summer due to thermal expansion.',
    'Sharks existed before trees — by about 200 million years.'
  ];

  function setLoading(isLoading) {
    if (!newBtn) return;
    newBtn.disabled = isLoading;
    if (isLoading) {
      factEl?.classList.add('loading');
    } else {
      factEl?.classList.remove('loading');
    }
  }

  function updateTweetLink(text) {
    if (!tweetLink) return;
    const tweet = `Fun fact: ${text}`;
    const url = new URL('https://twitter.com/intent/tweet');
    url.searchParams.set('text', tweet);
    tweetLink.href = url.toString();
  }

  const themeClasses = ['theme-space','theme-animals','theme-history','theme-science','theme-nature','theme-food','theme-tech','theme-random'];
  const themeEmojis = {
    space: ['🚀','🛰️','🌌','🪐','⭐','🌠'],
    animals: ['🐶','🐱','🦈','🐙','🦉','🦊','🦘','🐼'],
    history: ['🏺','🏛️','⛏️','📜','🗿','⚔️'],
    science: ['🔬','🧪','🧬','⚗️','🧲','💡'],
    nature: ['🌳','🌿','🌊','🌞','🗻','🍃'],
    food: ['🍯','🍌','🍓','🍽️','🥤','🧊'],
    tech: ['💻','🤖','🧠','⚙️','🛰️','📡'],
    random: ['✨','🎉','🤯','🧐','😄','🙌']
  };

  function pickEmoji(text, theme) {
    const t = (text || '').toLowerCase();
    const rules = [
      // Food
      { re: /(honey|hive|bees?)/, emoji: '🍯' },
      { re: /(banana)s?/, emoji: '🍌' },
      { re: /(strawberr)/, emoji: '🍓' },
      { re: /(water|freeze|mpemba|ice)/, emoji: '🧊' },
      // Space
      { re: /(venus|mars|planet|galaxy|universe|space|astronaut|orbit|moon|star)/, emoji: '🪐' },
      // Animals
      { re: /(octopus|tentacle)/, emoji: '🐙' },
      { re: /(shark)/, emoji: '🦈' },
      { re: /(cat|cats|kitten)/, emoji: '🐱' },
      { re: /(dog|dogs|puppy)/, emoji: '🐶' },
      { re: /(wombat)/, emoji: '🦘' },
      // History
      { re: /(ancient|tomb|archaeolog|pharaoh|pyramid|roman|greek)/, emoji: '🏺' },
      // Science
      { re: /(blood|hearts?)/, emoji: '🫀' },
      { re: /(physics|chemistry|molecule|atom)/, emoji: '🔬' },
      // Nature
      { re: /(tree|forest|sand|mountain|ocean|river|summer)/, emoji: '🌳' },
      // Tech
      { re: /(computer|robot|internet|software|code|ai)/, emoji: '🤖' }
    ];
    for (const { re, emoji } of rules) {
      if (re.test(t)) return emoji;
    }
    const pool = themeEmojis[theme] || themeEmojis.random;
    return pool[Math.floor(Math.random() * pool.length)] || '';
  }

  function detectTheme(text) {
    const t = (text || '').toLowerCase();
    const rules = [
      { name: 'space', match: /(space|planet|venus|mars|moon|star|galaxy|universe|astronaut|orbit)/ },
      { name: 'animals', match: /(animal|dog|cat|octopus|shark|wombat|bird|insect|mammal|species|poop|paw|toes)/ },
      { name: 'history', match: /(ancient|archaeolog|tomb|history|medieval|empire|roman|greek|pharaoh)/ },
      { name: 'science', match: /(physics|chemistry|blood|hearts|freeze|mpemba|expansion|atom|molecule|science)/ },
      { name: 'nature', match: /(tree|forest|sand|earth|mountain|ocean|river|nature|summer)/ },
      { name: 'food', match: /(honey|banana|strawberr|food|eat|edible|cook|freeze|water)/ },
      { name: 'tech', match: /(technology|computer|internet|robot|ai|software|code|engineering)/ }
    ];
    for (const rule of rules) {
      if (rule.match.test(t)) return rule.name;
    }
    return 'random';
  }

  function applyTheme(theme) {
    const cls = `theme-${theme}`;
    const body = document.body;
    for (const c of themeClasses) body.classList.remove(c);
    body.classList.add(cls);
  }

  let currentFact = { text: '', source: undefined };

  function showFact(text, source) {
    const theme = detectTheme(text);
    const emoji = pickEmoji(text, theme);
    const display = emoji ? `${text} ${emoji}` : text;

    if (factEl) factEl.textContent = display;
    if (sourceEl) {
      if (source) {
        sourceEl.textContent = `Source: ${source}`;
        sourceEl.hidden = false;
      } else {
        sourceEl.hidden = true;
      }
    }
    updateTweetLink(display);
    applyTheme(theme);
    currentFact = { text: display, source };
    syncFavoriteButton();
  }

  async function fetchRandomFactForCategory(wantedCategory) {
    // Try public API; fall back to local list if it fails or is blocked
    const apiUrls = [
      'https://uselessfacts.jsph.pl/api/v2/facts/random?language=en'
    ];

    // Try multiple times to get a fact matching the category
    const MAX_TRIES = wantedCategory && wantedCategory !== 'all' ? 6 : 1;
    for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
      for (const api of apiUrls) {
        try {
          const res = await fetch(api, { cache: 'no-store' });
          if (!res.ok) throw new Error('Network response not ok');
          const data = await res.json();
          const text = data?.text || data?.data || data?.fact || '';
          if (text) {
            const theme = detectTheme(text);
            if (!wantedCategory || wantedCategory === 'all' || theme === wantedCategory) {
              return { text, source: data?.source || data?.source_url || undefined };
            }
          }
        } catch (_) {
          // try next or fall back
        }
      }
    }

    // Fallback local facts, optionally filtered
    const pool = (wantedCategory && wantedCategory !== 'all')
      ? fallbackFacts.filter(t => detectTheme(t) === wantedCategory)
      : fallbackFacts;
    const text = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : fallbackFacts[0];
    return { text, source: undefined };
  }

  async function handleNewFact() {
    setLoading(true);
    try {
      const wantedCategory = categorySelect?.value || 'all';
      const { text, source } = await fetchRandomFactForCategory(wantedCategory);
      showFact(text, source);
    } catch (error) {
      showFact('Oops, could not load a fact right now. Try again.', undefined);
      factEl?.classList.add('error');
    } finally {
      setLoading(false);
    }
  }

  // Favorites storage
  const FAVORITES_KEY = 'funfacts.favorites.v1';

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveFavorites(list) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function isFavorite(text) {
    const list = loadFavorites();
    return list.some(item => item.text === text);
  }

  function renderFavorites() {
    if (!favoritesListEl) return;
    const list = loadFavorites();
    favoritesListEl.innerHTML = '';
    for (const item of list) {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'fav-text';
      span.textContent = item.text;

      const actions = document.createElement('div');
      actions.className = 'fav-actions';
      const del = document.createElement('button');
      del.className = 'btn';
      del.type = 'button';
      del.textContent = 'Remove';
      del.addEventListener('click', () => {
        removeFavorite(item.text);
      });
      actions.appendChild(del);

      li.appendChild(span);
      li.appendChild(actions);
      favoritesListEl.appendChild(li);
    }
  }

  function addFavorite(text) {
    const list = loadFavorites();
    if (!list.some(i => i.text === text)) {
      list.unshift({ text, createdAt: Date.now() });
      saveFavorites(list);
    }
    renderFavorites();
  }

  function removeFavorite(text) {
    const list = loadFavorites().filter(i => i.text !== text);
    saveFavorites(list);
    renderFavorites();
    syncFavoriteButton();
  }

  function clearFavorites() {
    saveFavorites([]);
    renderFavorites();
    syncFavoriteButton();
  }

  function syncFavoriteButton() {
    if (!favoriteBtn) return;
    const fav = isFavorite(currentFact.text);
    favoriteBtn.setAttribute('aria-pressed', fav ? 'true' : 'false');
    favoriteBtn.textContent = fav ? '★ Saved' : '★ Save';
  }

  // Auto-rotate facts every 30 seconds and reset on manual click
  let rotationTimerId = null;
  const ROTATION_MS = 15000;

  function startRotation() {
    if (rotationTimerId) clearInterval(rotationTimerId);
    rotationTimerId = setInterval(() => {
      handleNewFact();
    }, ROTATION_MS);
  }

  newBtn?.addEventListener('click', () => {
    handleNewFact();
    startRotation();
  });

  favoriteBtn?.addEventListener('click', () => {
    if (!currentFact.text) return;
    if (isFavorite(currentFact.text)) {
      removeFavorite(currentFact.text);
    } else {
      addFavorite(currentFact.text);
    }
    syncFavoriteButton();
  });

  clearFavoritesBtn?.addEventListener('click', () => clearFavorites());
  categorySelect?.addEventListener('change', () => {
    handleNewFact();
    startRotation();
  });

  // Load an initial fact and start rotation
  handleNewFact();
  renderFavorites();
  startRotation();
})();


