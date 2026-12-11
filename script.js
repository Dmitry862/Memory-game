const body = document.querySelector('body');
// состояния карточек
let firstCard = null,
  secondCard = null,
  isLocked = false,
  matched = 0,
  moves = 0,
  isGameOver = false,
  isImagesLoaded = false,
  isStartButtonClicked = false,
  pairsCount = 4,
  nextLevel = 4,
  loadedImages = [],
  currentImageIndex = 0,
  carouselTimer = null;
const FLIP_DELAY = 1200;

//функция создания элемента
function createElement(tag, parent, classlist = null, text = '') {
  const newElement = document.createElement(tag);
  if (Array.isArray(classlist)) {
    newElement.classList.add(...classlist);
  } else {
    newElement.classList.add(classlist);
  }
  newElement.textContent = text;
  const parentElemen =
    typeof parent === 'string' ? document.querySelector(parent) : parent;
  if (!parentElemen) {
    console.warn(`Родительский элемент "${parent}" не найден`);
    return null;
  } else {
    parentElemen.appendChild(newElement);
    return newElement;
  }
}

// создание элементов
createElement('div', 'body', 'wrapper');
const gameInfo = createElement('div', '.wrapper', 'game_info');
createElement('div', 'div.wrapper', 'cardPlace');
const modalWindow = createElement('div', 'div.wrapper', 'modal');
const modalContent = createElement('div', '.modal', 'modal_content');
const modalTitle = createElement('p', '.modal_content', 'title_text');
const errorLoadPicture = createElement('p', '.modal_content', 'error_message');
const modalMemoryText = createElement('p', '.modal_content', 'memory_text');
const modalText = createElement('p', '.modal_content', 'modal_content_text');
const modalSignOff = createElement('p', '.modal_content', 'sign_off');
const startButton = createElement('button', '.modal_content', 'start_btn');
const winWindow = createElement('div', 'div.wrapper', 'win_window');
const winContent = createElement('div', '.win_window', 'win_content');
const winTitle = createElement('p', '.win_content', 'win_title');
const winMessage = createElement('p', '.win_content', 'win_message');
const winByeMessage = createElement('p', '.win_content', 'win_bye_message');
const winButton = createElement('p', '.win_content', 'win_btn');
const finalWindow = createElement('div', 'div.wrapper', 'final_window');
const finalContent = createElement('div', '.final_window', 'final_content');
const finalTitle = createElement('p', '.final_content', 'final_title');
const finalMessage = createElement('p', '.final_content', 'final_message');
const finalAction = createElement('div', '.final_content', 'final_action');
const restartButton = createElement('button', '.final_action', 'restart_btn');
const finishButton = createElement('button', '.final_action', 'finish_btn');
const levelSelect = createElement('select', '.game_info', 'level');
const easyOption = createElement('option', 'select.level', null, '1й разряд');
easyOption.value = 4;
const mediumOption = createElement(
  'option',
  'select.level',
  null,
  'Кандидат в мастера спорта',
);
mediumOption.value = 8;
const hardOption = createElement(
  'option',
  'select.level',
  null,
  'Мастер спорта',
);
hardOption.value = 12;
const extraOption = createElement(
  'option',
  'select.level',
  null,
  'Мастер спорта меэжународного класса',
);
extraOption.value = 18;
const movesElement = createElement(
  'p',
  '.game_info',
  'moves',
  `Количество ходов: ${moves}`,
);
errorLoadPicture.style.display = 'none';
const carousel = createElement('div', 'body', 'carousel');
const carouselImage = createElement('img', carousel, 'carousel_image');
const carouselPrev = createElement('button', carousel, 'carousel_prev', '←');
const carouselNext = createElement('button', carousel, 'carousel_next', '→');
const carouselCloseButton = createElement(
  'button',
  carousel,
  'carousel_close',
  'x',
);

// звуковые эффекты
const cardClickSound = new Audio('./sound/card_click.wav');
const rogerSound = new Audio('./sound/r.wav');
const confirmSound = new Audio('./sound/cfm.wav');
const backgroundMusic = new Audio('./sound/bg-music.mp3');

//содержимое модального окна
modalTitle.textContent = 'Привет, Друзья!';
modalMemoryText.textContent =
  'Помните наши поездки на RK3T ! Долгие разговоры, азарт охоты за дальними корреспондентами, крики и стуки по клавиатуре во время CONTESTов, голоса в эфире и незабываемые моменты, которые нас объединяли.С тех пор прошло много времени, но хорошие воспоминания остаются с нами.';
modalText.textContent =
  'Эта небольшая игра - повод снова встретиться, пусть даже виртуально, вспомнить те дни и улыбнуться.';
modalSignOff.textContent = 'Удачи в игре и приятных воспоминаний!';
startButton.textContent = 'Вспомним те времена';

//содержимое окна win
winTitle.textContent = 'You Win!';
winMessage.textContent =
  'Отличная работа! Поздравляю! Все пары найдены! Память не подвела. Как и в эфире здесь важны терпение, внимание и немного удачи. Здорово, что мы снова встретились, пусть и за карточной игрой. ';
winByeMessage.textContent =
  'А теперь немного приятных воспоминаний! До новых встреч в эфире. 73! Удачи! Пока ;-)';
winButton.textContent = 'Посмотреть фотографии';

//собержимое окна Final
finalTitle.textContent = 'До новых встреч!';
finalMessage.textContent =
  'Спасибо, что стали частью этого небольшого путешествия в прошлое. Надеюсь, эти фотографии пробудили приятные воспоминания о наших встречах, поездках и незабываемых моментах в эфире.Пусть расстояния не мешают нам оставаться на связи. До новых встреч в эфире! 73!';
restartButton.textContent = 'Сыграть еще раз?';
finishButton.textContent = 'Завершить';

// клик на кнопке начала и конца игры
modalWindow.style.display = 'flex';
startButton.addEventListener('click', (e) => {
  if (isImagesLoaded) {
    modalWindow.style.display = 'none';
    startGame();
  }
  isStartButtonClicked = true;
});
winButton.addEventListener('click', (e) => {
  if (matched === pairsCount && pairsCount === 18) {
    winWindow.style.display = 'none';
    startCarousel();
    return;
  }
  winWindow.style.display = 'none';
  levelSelect.value = nextLevel;
  levelSelect.dispatchEvent(new Event('change'));
});

//функция проигрывания музыки
function musicPlay() {
  if (backgroundMusic.paused) {
    backgroundMusic.currentTime = 0;
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.15;
    backgroundMusic.play();
  }
}

//выбор уровня сложности
levelSelect.addEventListener('change', (e) => {
  pairsCount = Number(e.target.value);
  if (pairsCount === 18) {
    cards.classList.remove('grid-four');
    cards.classList.remove('grid-six');
    cards.classList.add('grid-nine');
    cards.style.maxWidth = '1593px';
  } else if (pairsCount === 12) {
    cards.classList.remove('grid-nine');
    cards.classList.remove('grid-four');
    cards.classList.add('grid-six');
    cards.style.maxWidth = '1062px';
  } else {
    cards.classList.remove('grid-six');
    cards.classList.add('grid-four');
    cards.style.maxWidth = '708px';
  }

  resetGame();
});

//функция создание карточек
const arrayOfUniqCards = [
  'r3tig.jpg',
  'r3tm_Ksusha.jpg',
  'r3tm.jpg',
  'r3tw.jpg',
  'r3tzl.jpg',
  'rc3t.jpg',
  'rj3t.jpg',
  'rk3tt.jpg',
  'ru3t.jpg',
  'rw3tn_u3t_tig_j3t_tfg.jpg',
  'rw3tn.jpg',
  'tn_tlz.jpg',
  'rk3t_pessage.jpg',
  'antenna_430.jpg',
  '1.jpg',
  '2.jpg',
  '3.jpg',
  'cat.jpg',
];
const gameCards = [];

const cards = document.querySelector('.cardPlace');

function createGameCards() {
  gameCards.length = 0;
  const copyOfUniqCards = [...arrayOfUniqCards];
  shuffle(copyOfUniqCards);
  copyOfUniqCards.slice(0, pairsCount).forEach((el) => {
    if (el) {
      gameCards.push(el, el);
    } else return;
  });
  shuffle(gameCards);
  gameCards.forEach((symbol) => {
    const card = document.createElement('button');
    card.dataset.symbol = symbol;
    card.classList.add('BTN');
    cards.appendChild(card);
    const cardBack = createElement('div', card, 'card-back');
    const cardFront = createElement('div', card, 'card-front');
    const frontImage = document.createElement('img');
    frontImage.src = `./images/friends/${symbol}`;
    cardFront.appendChild(frontImage);
  });
  return;
}

// Перемешивание карточек
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}
createGameCards();

//функция показа всех карточек
function showAllCards() {
  const allCards = cards.querySelectorAll('.BTN');
  isLocked = true;
  allCards.forEach((el) => {
    openCard(el);
  });
  setTimeout(() => {
    allCards.forEach((el) => {
      closeCard(el);
    });
    isLocked = false;
  }, 3000);
}

//функция обработчик событий клик на доску с карточками
function handleCardClick(event) {
  const card = event.target.closest('.BTN');
  if (!card) return;
  if (card.classList.contains('matched')) return;
  if (card === firstCard) return;
  if (isLocked) return;
  if (isGameOver) return;
  cardClickSound.currentTime = 0;
  cardClickSound.volume = 0.7;
  // cardClickSound.play();
  cardClickSound.play().catch((error) => {
    console.log('Ошибка cardClickSound:', error);
  });
  openCard(card);
  if (firstCard === null) {
    firstCard = card;
  } else {
    secondCard = card;
    moves++;
    movesElement.textContent = `Количество ходов: ${moves}`;
    checkMatch();
  }
}
cards.addEventListener('click', handleCardClick);

//функция открытия карточки
function openCard(card) {
  card.classList.add('opened');
  const front = card.querySelector('.card-front');
}

//функция закрытия карточек
function closeCard(card) {
  card.classList.remove('opened');
}

//функция проверки совпадения
function checkMatch() {
  if (firstCard && secondCard) {
    isLocked = true;
    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
      matched++;
      firstCard.classList.add('matched');
      secondCard.classList.add('matched');
      firstCard = null;
      secondCard = null;
      isLocked = false;
      if (matched === pairsCount && pairsCount < 18) {
        if (pairsCount === 4) {
          nextLevel = 8;
          winWindow.style.display = 'flex';
          winTitle.textContent = 'Level Complete!';
          winMessage.textContent = `Следующий уровень КМС с 8ю карточками`;
          winByeMessage.style.display = 'none';
          winButton.textContent = 'Продолжить';
          confirmSound.currentTime = 0;
          confirmSound.play();
        } else if (pairsCount === 8) {
          nextLevel = 12;
          winWindow.style.display = 'flex';
          winTitle.textContent = 'Level Complete!';
          winMessage.textContent = `Следующий уровень МС с 12ю карточками`;
          winByeMessage.style.display = 'none';
          winButton.textContent = 'Продолжить';
          confirmSound.currentTime = 0;
          confirmSound.play();
        } else if (pairsCount === 12) {
          nextLevel = 18;
          winWindow.style.display = 'flex';
          winTitle.textContent = 'Level Complete!';
          winMessage.textContent = `Следующий уровень МСМК с 18ю карточками`;
          winByeMessage.style.display = 'none';
          winButton.textContent = 'Продолжить';
          confirmSound.currentTime = 0;
          confirmSound.play();
        }
        console.log(nextLevel);
      } else if (matched === pairsCount) {
        winWindow.style.display = 'flex';
        confirmSound.currentTime = 0;
        confirmSound.play();
        isGameOver = true;
      } else {
        rogerSound.currentTime = 0;
        rogerSound.play();
      }
    } else {
      timerId();
    }
  }
}

//функция задержки
function timerId() {
  setTimeout(() => {
    closeCard(firstCard);
    closeCard(secondCard);
    firstCard = null;
    secondCard = null;
    isLocked = false;
  }, FLIP_DELAY);
}

//функция сброса игры
function resetGame() {
  firstCard = null;
  secondCard = null;
  isLocked = false;
  matched = 0;
  moves = 0;
  isGameOver = false;
  movesElement.textContent = `Количество ходов: ${moves}`;
  cards.textContent = '';
  shuffle(gameCards);
  createGameCards();
  console.log(gameCards);
  console.log(cards);
  console.log(cards.children.length);
  showAllCards();
}

// footer
const footer = createElement('footer', '.wrapper', 'footer');
const telegramIcon = new Image();
telegramIcon.src = './images/telegram.png';
telegramIcon.alt = 'telegram';
const copyRight = createElement('div', '.footer', 'copy_right');
const footerText = createElement(
  'p',
  '.copy_right',
  'footer_text',
  '©2026 Memory game',
);
const footerLink = createElement('div', '.footer', 'footer_link');
const footerContacts = createElement(
  'a',
  '.footer_link',
  'footer_contacts',
  'Created by RK3TT',
);
footerContacts.appendChild(telegramIcon);
footerContacts.setAttribute('href', 'https://t.me/dmitryft950');
footerContacts.target = '_blank';
footerContacts.rel = 'noopener noreferrer';

//загрузка изображений в начале игры
function preLoadImage(file) {
  const loadFilePromise = new Promise((resolve, reject) => {
    const newImg = new Image();
    newImg.addEventListener('load', function () {
      resolve(newImg);
    });
    newImg.addEventListener('error', function () {
      reject('Error');
    });
    newImg.src = `./images/friends/${file}`;
  });

  return loadFilePromise;
}
async function initializeGame() {
  const imagePromises = arrayOfUniqCards.map((file) => {
    return preLoadImage(file);
  });
  const imagesLoaded = await Promise.allSettled(imagePromises);
  const hasFailedImages = imagesLoaded.some((el) => {
    return el.status === 'rejected';
  });
  if (hasFailedImages) {
    errorLoadPicture.style.display = 'block';
    errorLoadPicture.textContent =
      'Не удалось загрузить некоторые изображения. Проверьте подключение к интернету и попробуйте обновить страницу';
    startButton.disabled = true;
    console.log('Не все изображения были загружены');
  } else {
    loadedImages = imagesLoaded
      .filter((el) => {
        return el.status === 'fulfilled';
      })
      .map((el) => {
        return el.value;
      });
    isImagesLoaded = true;
    if (isStartButtonClicked) {
      modalWindow.style.display = 'none';
      startGame();
    }
  }
}
initializeGame();

function startGame() {
  showAllCards();
  musicPlay();
}

//старт карусели
function startCarousel() {
  currentImageIndex = 0;
  carousel.style.display = 'flex';
  carouselImage.src = loadedImages[0].src;
  if (carouselTimer === null) {
    carouselTimer = setInterval(showNextImage, 4000);
  }
}

// стоп карусели
function stopCarousel() {
  clearInterval(carouselTimer);
  carouselTimer = null;
}

carouselNext.addEventListener('click', () => {
  showNextImage();
  restartCarouselTimer();
});
carouselPrev.addEventListener('click', () => {
  showPrevImage();
  restartCarouselTimer();
});

//функция показа предыдущей фотографии
function showPrevImage() {
  if (currentImageIndex === 0) {
    currentImageIndex = loadedImages.length - 1;
  } else {
    currentImageIndex--;
  }
  carouselImage.src = loadedImages[currentImageIndex].src;
}

//функция показа карусели
function showNextImage() {
  if (currentImageIndex === loadedImages.length - 1) {
    currentImageIndex = 0;
  } else {
    currentImageIndex++;
  }
  carouselImage.src = loadedImages[currentImageIndex].src;
}
carouselCloseButton.addEventListener('click', () => {
  stopCarousel();
  carousel.style.display = 'none';
  finalWindow.style.display = 'flex';
});

//функция рестарт таймера карусели
function restartCarouselTimer() {
  stopCarousel();
  carouselTimer = setInterval(showNextImage, 4000);
}

restartButton.addEventListener('click', () => {
  finalWindow.style.display = 'none';
  startGame();
});
finishButton.addEventListener('click', () => {
  finalWindow.style.display = 'none';
  backgroundMusic.pause();
});
