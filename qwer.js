const quoteTab = document.getElementById('quoteTab');
const jokeTab = document.getElementById('jokeTab');
const mainText = document.getElementById('mainText');
const subText = document.getElementById('subText');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');

let currentMode = 'quote';
let lastJokeIndex = -1;
let lastQuoteIndex = -1;

const ruJokes = [
  { setup: 'Почему программисты путают Хэллоуин и Рождество?', punchline: 'Потому что Oct 31 == Dec 25.' },
  { setup: 'Сколько программистов нужно, чтобы вкрутить лампочку?', punchline: 'Ни одного. Это аппаратная проблема.' },
  { setup: 'В чём разница между Java и JavaScript?', punchline: 'Примерно такая же, как между ковром и ковровой дорожкой.' },
  { setup: 'Жена говорит мужу-программисту: «Сходи в магазин, купи батон. Если будут яйца — возьми десяток».', punchline: 'Муж вернулся с десятью батонами.' },
  { setup: 'Что такое рекурсия?', punchline: 'Чтобы понять рекурсию, нужно сначала понять рекурсию.' },
  { setup: 'Почему Python-разработчики носят очки?', punchline: 'Потому что они не видят C#.' },
  { setup: 'Как успокоить плачущего JavaScript-разработчика?', punchline: 'Погладить по голове и сказать: «console.log(всё будет хорошо)».' },
  { setup: 'Почему программисты любят тёмную тему?', punchline: 'Потому что свет притягивает багов.' },
  { setup: 'В мире есть 10 типов людей:', punchline: 'Те, кто понимает двоичную систему, и те, кто нет.' },
  { setup: 'Почему программист уволился с работы?', punchline: 'Потому что он не получил массивы (arrays).' },
  { setup: 'Что сказал один массив другому?', punchline: 'Ничего, у них не было общих индексов.' },
  { setup: 'Почему в космосе нет программистов?', punchline: 'Там слишком много багов в невесомости и нет Ctrl+Z.' },
  { setup: 'Заходит как-то тестировщик в бар...', punchline: 'Забегает в бар, пролезает в бар, заказывает: кружку пива, 2 кружки пива, 0 кружек пива, -1 кружку пива, ящерицу в стакане.' },
  { setup: 'Оптимист: стакан наполовину полон. Пессимист: стакан наполовину пуст.', punchline: 'Программист: стакан в два раза больше, чем нужно.' },
  { setup: 'Как называется место, где программисты отдыхают после работы?', punchline: 'Байт-клуб.' },
  { setup: 'Почему бэкендер не пошёл на свидание?', punchline: 'Он не смог наладить фронтенд.' },
  { setup: 'Что такое «удалённая работа» по-настоящему?', punchline: 'Когда ты удалил прод и теперь ищешь новую работу.' },
  { setup: 'Какой главный страх любого разработчика?', punchline: 'Когда код заработал с первого раза, и непонятно почему.' },
  { setup: 'Почему база данных грустила?', punchline: 'У неё не было ни одной связи (Relation).' },
  { setup: 'Сколько нужно разработчиков, чтобы обновить статус задачи в Jira?', punchline: 'Один, но он сделает это в пятницу вечером перед релизом.' }
];

const fallbackQuotes = [
  { quote: 'Программирование — это искусство говорить другому человеку, что ты хочешь от компьютера.', author: 'Дональд Кнут' },
  { quote: 'Сначала решите проблему, а затем пишите код.', author: 'Джон Джонсон' },
  { quote: 'Единственный способ делать великие дела — любить то, что вы делаете.', author: 'Стив Джобс' },
  { quote: 'Код похож на юмор. Если его приходится объяснять — он плохой.', author: 'Кори Хаус' },
  { quote: 'Любой дурак может написать код, понятный компьютеру. Хорошие программисты пишут код, понятный людям.', author: 'Мартин Фаулер' },
  { quote: 'Лучший способ предсказать будущее — создать его.', author: 'Алан Кей' },
  { quote: 'Простота — залог надёжности.', author: 'Эдсгер Дейкстра' }
];

function getRandomItem(list, lastIndexKey) {
  let index;
  do {
    index = Math.floor(Math.random() * list.length);
  } while (index === lastIndexKey && list.length > 1);
  return { item: list[index], index };
}

function fetchRussianQuoteJSONP() {
  return new Promise((resolve, reject) => {
    const callbackName = 'forismaticCallback_' + Date.now();
    const script = document.createElement('script');
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Timeout'));
    }, 4000);

    function cleanup() {
      clearTimeout(timeout);
      delete window[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[callbackName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.src = `https://forismatic.com{callbackName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error('Script error'));
    };

    document.body.appendChild(script);
  });
}

quoteTab.addEventListener('click', () => {
  currentMode = 'quote';
  quoteTab.classList.add('active');
  jokeTab.classList.remove('active');
  fetchContent();
});

jokeTab.addEventListener('click', () => {
  currentMode = 'joke';
  jokeTab.classList.add('active');
  quoteTab.classList.remove('active');
  fetchContent();
});

generateBtn.addEventListener('click', fetchContent);

copyBtn.addEventListener('click', () => {
  const fullText = subText.textContent
    ? `${mainText.textContent} — ${subText.textContent}`
    : mainText.textContent;

  navigator.clipboard.writeText(fullText);
  copyBtn.textContent = 'Скопировано!';
  setTimeout(() => {
    copyBtn.textContent = 'Копировать';
  }, 1500);
});

async function fetchContent() {
  generateBtn.disabled = true;
  mainText.textContent = 'Загрузка...';
  subText.textContent = '';

  if (currentMode === 'quote') {
    try {
      const data = await fetchRussianQuoteJSONP();
      mainText.textContent = `«${data.quoteText.trim()}»`;
      subText.textContent = data.quoteAuthor ? data.quoteAuthor.trim() : 'Неизвестный автор';
    } catch {
      const res = getRandomItem(fallbackQuotes, lastQuoteIndex);
      lastQuoteIndex = res.index;
      mainText.textContent = `«${res.item.quote}»`;
      subText.textContent = res.item.author;
    } finally {
      generateBtn.disabled = false;
    }
  } else {
    setTimeout(() => {
      const res = getRandomItem(ruJokes, lastJokeIndex);
      lastJokeIndex = res.index;
      mainText.textContent = res.item.setup;
      subText.textContent = res.item.punchline;
      generateBtn.disabled = false;
    }, 200);
  }
}

fetchContent();
