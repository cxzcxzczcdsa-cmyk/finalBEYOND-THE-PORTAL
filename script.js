// Imagine City: ต่อจาก HTML 3 หน้าเดิมให้เล่นครบ 25 หน้า
const pages = ['cover','story','howToPlay',...Array.from({length:22},(_,i)=>`page${i+4}`)];
const game = document.querySelector('.game');
const journeyProgress = document.querySelector('.journey-progress');
const pageArtwork = '.cover-logo, .cover-portal, .story-image, .scene-art, .instruction-icon, .identity-art';
const pageText = '.cover-text, .story-content > .chapter-tag, .story-content > h2, .story-content > p, .passport-heading, .traveler-form, .identity-header, .identity-details';
const pageButtons = '.choice-button, .cover-content > button, .story-content > button, .identity-actions > button:not([hidden]), .identity-actions > a:not([hidden])';
const scores = [0,0,0,0,0]; // ผู้กล้า, ราชินี, นักเวทย์, จอมมาร, นักเยียวยา
const answers = {}; // เก็บคำตอบแยกตามหมายเลขหน้า เพื่อย้อนกลับแก้ได้
let currentPage = 1;
let transitioning = false;
let answerPending = false;
const roles = [
  {
    name: 'ผู้กล้า', portrait: 'hero', major: 'IGD — Interactive and Game Design',
    summary: 'คุณชอบคิดเป็นระบบ แล้วเปลี่ยนโจทย์ยากให้เป็นความท้าทายที่สนุก',
    description: 'นักผจญภัยที่ชอบลงมือสำรวจและเปลี่ยนโจทย์ยากให้เป็นความท้าทายที่สนุก',
    study: 'ออกแบบเกม · ออกแบบด่าน · ประสบการณ์ผู้เล่น',
    careers: ['นักออกแบบเกม', 'นักออกแบบด่าน', 'นักออกแบบประสบการณ์ผู้เล่น'],
    strength: 'ชอบทดลองกติกาและสังเกตว่าผู้เล่นสนุกหรือติดขัดตรงไหน',
    skills: 'ออกแบบกติกา วางเส้นทางในด่าน และสังเกตพฤติกรรมจากการทดสอบเล่น',
    project: 'ร่างเกมเดินสำรวจเมืองหนึ่งด่าน ให้ผู้เล่นเก็บสีสามสี แล้วชวนเพื่อนลองเล่นและจดจุดที่เขาสับสน'
  },
  {
    name: 'ราชินี', portrait: 'queen', major: 'DGD — Digital Graphic Design',
    summary: 'คุณมองเห็นว่าภาพ สี และตัวอักษรจะช่วยให้คนจดจำเมืองนี้ได้ยังไง',
    description: 'นักออกแบบที่มองภาพรวมเก่งและจัดไอเดียให้สื่อสารได้ชัดเจน',
    study: 'กราฟิกดิจิทัล · อัตลักษณ์แบรนด์ · ออกแบบหน้าจอ',
    careers: ['นักออกแบบกราฟิก', 'นักออกแบบอัตลักษณ์แบรนด์', 'นักออกแบบหน้าจอ (UI)'],
    strength: 'มองเห็นว่าภาพ สี และตัวอักษรช่วยให้คนจดจำเรื่องเดียวกันได้อย่างไร',
    skills: 'จัดลำดับข้อมูล เลือกแบบอักษร และสร้างระบบสีที่ใช้ได้หลายสื่อ',
    project: 'ออกแบบโปสเตอร์เทศกาลกับหน้าจอลงทะเบียนให้ใช้ภาษาและองค์ประกอบภาพชุดเดียวกัน'
  },
  {
    name: 'นักเวทย์', portrait: 'wizard', major: 'DGA — Digital Arts',
    summary: 'คุณใช้จินตนาการสร้างตัวละครและฉากที่ทำให้เรื่องราวของเมืองมีชีวิต',
    description: 'นักสร้างสรรค์ที่ใช้จินตนาการเป็นพลัง',
    study: 'ศิลปะดิจิทัล · ออกแบบตัวละคร · คอนเซปต์อาร์ต',
    careers: ['นักวาดภาพประกอบ', 'นักออกแบบตัวละคร', 'คอนเซปต์อาร์ตทิสต์'],
    strength: 'ถ่ายทอดอารมณ์และเรื่องราวผ่านสี รูปทรง และรายละเอียดของตัวละครได้',
    skills: 'ร่างซิลูเอตตัวละคร จัดแสง และเลือกพาเลตให้เข้ากับอารมณ์ของฉาก',
    project: 'ออกแบบชาวเมืองหนึ่งตัวด้วยซิลูเอตสามแบบ แล้วลงสีแบบที่ชอบในฉากก่อนและหลังเมืองได้สีคืน'
  },
  {
    name: 'จอมมาร', portrait: 'demon', major: 'AFX — Computer Animation and Visual Effects',
    summary: 'คุณชอบทำให้ฉากนิ่ง ๆ มีชีวิตด้วยการเคลื่อนไหว แสง และเอฟเฟกต์',
    description: 'นักทดลองที่ชอบทำให้ภาพและไอเดียเหนือจริงมีชีวิต',
    study: 'แอนิเมชัน 3 มิติ · สร้างโมเดล · วิชวลเอฟเฟกต์',
    careers: ['นักทำแอนิเมชัน 3 มิติ', 'นักสร้างโมเดล 3 มิติ', 'วิชวลเอฟเฟกต์อาร์ตทิสต์'],
    strength: 'สนใจว่าจังหวะและการเคลื่อนไหวทำให้ฉากที่นิ่งอยู่ดูมีชีวิตได้อย่างไร',
    skills: 'ร่างสตอรีบอร์ด วางคีย์เฟรม และทดลองจัดแสงหรือเพิ่มเอฟเฟกต์ให้ฉาก',
    project: 'ทำแอนิเมชันสั้นสามวินาที ให้ดาวดวงหนึ่งค่อย ๆ จุดไฟบนเวทีเทศกาล'
  },
  {
    name: 'นักเยียวยา', portrait: 'healer', major: 'DEN — Digital Entertainment',
    summary: 'คุณชอบเล่าเรื่องและชวนผู้คนมามีส่วนร่วมกับสิ่งที่เกิดขึ้นในเมือง',
    description: 'นักเล่าเรื่องที่ใส่ใจผู้คนและชอบสร้างพื้นที่ให้ทุกคนมีส่วนร่วม',
    study: 'ดิจิทัลคอนเทนต์ · การเล่าเรื่อง · ออกแบบกิจกรรม',
    careers: ['คอนเทนต์ครีเอเตอร์', 'โปรดิวเซอร์งานอีเวนต์', 'ผู้ดูแลชุมชนออนไลน์'],
    strength: 'จับประเด็นได้ว่าคนดูอยากมีส่วนร่วมกับเรื่องหรือกิจกรรมอย่างไร',
    skills: 'วางโครงเรื่อง เขียนสคริปต์สั้น และออกแบบกิจกรรมที่ชวนคนดูโต้ตอบ',
    project: 'วางแผนคลิปชวนร่วมงานเทศกาลความยาว 30 วินาที พร้อมคำถามให้คนดูเลือกว่าจะคืนสีให้ย่านไหนก่อน'
  }
];
const districts = [
  {name: 'สนามแห่งการเล่น', art: 'game-arena', question: 'เกมของคุณจะเริ่มจากอะไร?', careers: ['นักออกแบบเกมและด่าน', 'นักวาดภาพสำหรับเกม', 'นักออกแบบโลกเสมือน (VR / AR)', 'โปรดิวเซอร์เกม']},
  {name: 'ถนนเอกลักษณ์', art: 'design-street', question: 'อยากฝากลายเซ็นของคุณไว้กับงานแบบไหน?', careers: ['นักออกแบบอัตลักษณ์แบรนด์', 'นักออกแบบหน้าจอ (UI)', 'นักออกแบบบรรจุภัณฑ์', 'อาร์ตไดเรกเตอร์']},
  {name: 'ตรอกจินตนาการ', art: 'art-sketchbook', question: 'อยากสร้างสรรค์งานแบบไหนในย่านศิลป์?', careers: ['นักออกแบบตัวละคร', 'นักวาดคอนเซปต์และฉากหลัง', 'นักวาดการ์ตูนและสตอรีบอร์ด', 'นักวาดภาพประกอบ']},
  {name: 'กำแพงแห่งเรื่องราว', art: 'film-wall', question: 'ถ้าได้ทำหนังสักเรื่อง คุณอยากดูแลส่วนไหน?', careers: ['นักทำแอนิเมชัน 3 มิติ', 'นักสร้างโมเดล 3 มิติ', 'วิชวลเอฟเฟกต์อาร์ตทิสต์', 'นักรวมองค์ประกอบภาพ']},
  {name: 'เวทีแห่งตัวตน', art: 'small-stage', question: 'บทบาทไหนบนเวทีหรือเบื้องหลังที่คุณอยากลอง?', careers: ['คอนเทนต์ครีเอเตอร์', 'โปรดิวเซอร์งานอีเวนต์', 'โปรดิวเซอร์สตรีมมิง', 'ผู้ดูแลชุมชนออนไลน์']}
];
const districtChoices = new Map();

function districtRoute() {
  const districtScores = roles.map(() => 0);
  for (const page of [5, 6, 7, 10, 11, 12]) {
    if (Object.hasOwn(answers, page)) districtScores[answers[page]]++;
  }
  const ranked = districtScores.map((score, index) => ({score, index}))
    .sort((first, second) => second.score - first.score || first.index - second.index);
  const [first, second] = ranked;
  return second.score > 0 && first.score - second.score <= 1
    ? [first.index, second.index]
    : [first.index];
}

function renderDistrict(page, screen) {
  const index = districtRoute()[page === 15 ? 1 : 0];
  const district = districts[index];
  const art = screen.querySelector('[data-district-art]');
  const source = `images/scenes/${district.art}.png`;
  if (art.getAttribute('src') !== source) art.src = source;
  art.alt = district.name;

  screen.querySelector('[data-district-name]').textContent = `บทที่ 3 · ${district.name}`;
  screen.querySelector('[data-district-question]').textContent = district.question;
  const buttons = district.careers.map(career => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice-button';
    button.classList.toggle('selected', districtChoices.get(index) === career);
    button.textContent = career;
    button.addEventListener('click', () => {
      if (transitioning || currentPage !== page) return;
      playChoiceSound();
      districtChoices.set(index, career);
      showPage(page === 14 && districtRoute().length === 2 ? 15 : 16);
    });
    return button;
  });
  screen.querySelector('[data-district-choices]').replaceChildren(...buttons);
}
// การจับคู่บทบาทกับสาขาเป็นตัวอย่างสำหรับทดสอบ ปรับได้ภายหลัง
function updateProgress(page, screen){
  const progress=Math.max(0,Math.min(1,(page-1)/22));
  game.style.setProperty('--progress',progress.toFixed(3));
  document.documentElement.style.setProperty('--world-progress',progress.toFixed(3));
  game.style.setProperty('--journey', ((page-1)/24*100).toFixed(2)+'%');
  if(journeyProgress) journeyProgress.hidden = page === 1 || page === 25;
  game.dataset.stage=String(Math.min(5,Math.floor(progress*5)));
  // Brighten only the lower background, not the whole screen.
  game.style.setProperty('--bottom-light',progress.toFixed(3));
  game.style.setProperty('--scene-light',(progress * .68).toFixed(3));
  // ประตูใช้ภาพเดียวต่อฉาก ป้องกันเงาซ้อนจากสองภาพคนละรูปทรง
  const stage = Math.min(5, Math.floor(progress * 5 + 0.001));
  game.style.setProperty('--portal-glow',progress.toFixed(3));
  screen.querySelectorAll('.portal-layers').forEach(layers=>{
    const base=layers.querySelector('.portal-base');
    const next=layers.querySelector('.portal-next');
    const url=`images/portal-${stage}.png`;
    if(base.getAttribute('src')!==url) base.src=url;
    if(next) next.style.display='none';
  });
}
const roleDetails = document.getElementById('roleDetails');
document.getElementById('openRoleDetails').addEventListener('click', () => roleDetails.showModal());

function resultRanking() {
  const lastChoice = answers[23];
  const ranked = scores.map((score, index) => ({ score, index }))
    .sort((first, second) => second.score - first.score
      || Number(second.index === lastChoice) - Number(first.index === lastChoice)
      || first.index - second.index);
  const [first, second] = ranked;
  return second.score > 0 && first.score - second.score <= 1
    ? [first.index, second.index]
    : [first.index];
}

function portraitSource(portrait) {
  return portrait === 'demon'
    ? 'images/dossier/demon-portrait.png'
    : `images/dossier/${portrait}.webp`;
}

function showPortrait(id, role) {
  const image = document.getElementById(id);
  image.hidden = !role;
  if (role) {
    image.src = portraitSource(role.portrait);
    image.alt = `ภาพประกอบบทบาท${role.name}`;
  }
}

function renderResult() {
  const ranking = resultRanking();
  const results = ranking.map(index => roles[index]);
  const [primary, secondary] = results;
  const title = results.map(role => role.name).join(' + ');
  const nickname = getTravelerName();
  const [majorCode, majorName] = primary.major.split(' — ');
  const secondaryRole = document.getElementById('resultSecondaryRole');
  secondaryRole.hidden = !secondary;
  secondaryRole.textContent = secondary
    ? `อีกด้านที่น่าลองสำรวจ · ${secondary.name} (${secondary.major.split(' — ')[0]})`
    : '';

  document.getElementById('resultRole').textContent = primary.name;
  document.getElementById('resultCardSummary').textContent = primary.summary;
  document.getElementById('roleDetailsTitle').textContent = title;
  document.getElementById('resultTravelerName').textContent = nickname;
  document.getElementById('roleDetailsTravelerName').textContent = nickname;
  document.getElementById('resultMajorCode').textContent = majorCode;
  document.getElementById('resultMajorName').textContent = majorName;
  document.getElementById('roleDetailsMajor').textContent = results.map(role => role.major).join('\n');

  showPortrait('resultPortrait', primary);
  showPortrait('roleDetailsPortrait', primary);
  showPortrait('roleDetailsSecondPortrait', secondary);

  for (const [id, field] of [
    ['resultDescription', 'description'],
    ['resultStudy', 'study'],
    ['roleDetailsStrength', 'strength'],
    ['roleDetailsSkills', 'skills'],
    ['roleDetailsProject', 'project'],
  ]) {
    document.getElementById(id).textContent = results
      .map(role => secondary ? `${role.name} · ${role[field]}` : role[field])
      .join('\n');
  }

  const visitedRoute = districtRoute();
  const careers = ranking.flatMap(index => {
    const role = roles[index];
    const chosen = visitedRoute.includes(index) ? districtChoices.get(index) : null;
    const examples = chosen
      ? [chosen, ...role.careers.filter(name => name !== chosen)].slice(0, 3)
      : role.careers;
    return examples.map(name => {
      const item = document.createElement('li');
      item.textContent = secondary ? `${role.major.split(' — ')[0]} · ${name}` : name;
      return item;
    });
  });
  document.getElementById('resultCareers').replaceChildren(...careers);
}
// ใส่ URL สมัครรับข่าวสารของ SDM เมื่อช่องทางพร้อมใช้งาน
const newsletterUrl = '';
if (newsletterUrl) {
  const link = document.getElementById('newsletterLink');
  link.href = newsletterUrl;
  link.hidden = false;
  document.getElementById('newsletterUnavailable').hidden = true;
}

const shareButton = document.getElementById('shareResultButton');
const shareStatus = document.getElementById('shareStatus');
const shareText = document.getElementById('shareText');
function resetShare() {
  shareStatus.hidden = true;
  shareText.hidden = true;
}

shareButton.addEventListener('click', async () => {
  resetShare();
  shareButton.disabled = true;
  const role = document.getElementById('roleDetailsTitle').textContent;
  const major = resultRanking().map(index => roles[index].major).join(' / ');
  const text = `ฉันได้บทบาท “${role}” ใน Imagine City ✦\nสาขาที่น่าลองสำรวจ: ${major}`;
  const link = ['https:', 'http:'].includes(location.protocol)
    ? location.origin + location.pathname
    : '';
  const shareData = link ? { title: 'Imagine City', text, url: link } : { title: 'Imagine City', text };
  const message = link ? `${text}\n${link}` : text;

  try {
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      shareStatus.textContent = 'คัดลอกผลลัพธ์แล้ว นำไปวางในแชตหรือโพสต์ได้เลย';
    } catch {
      shareText.value = message;
      shareText.hidden = false;
      shareText.focus();
      shareText.select();
      shareStatus.textContent = 'เลือกคัดลอกข้อความด้านล่างเพื่อแชร์ผลลัพธ์';
    }
    shareStatus.hidden = false;
  } finally {
    shareButton.disabled = false;
  }
});

function restoreSelections(){
  document.querySelectorAll('[data-page]').forEach(section=>{
    const page=Number(section.dataset.page);
    section.querySelectorAll('[data-choice]').forEach(button=>{
      button.classList.toggle('selected',answers[page]===Number(button.dataset.choice));
    });
  });
}
async function showPage(page) {
  if (page === 15 && districtRoute().length < 2) page = 14;
  if (transitioning || answerPending || page < 1 || page > pages.length || page === currentPage) return;
  const previous = document.getElementById(pages[currentPage - 1]);
  const incoming = document.getElementById(pages[page - 1]);
  if (!previous || !incoming) return;
  if (currentPage === 23) releaseCityHold();
  transitioning = true;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previousScroll = window.scrollY;
  const moveFocus = previous.contains(document.activeElement);

  if (page >= 14 && page <= 15) renderDistrict(page, incoming);
  updateProgress(page, incoming);
  if (page === 25) {
    renderResult();
    resetShare();
  }

  const animations = [];
  try {
    previous.inert = true;
    incoming.inert = true;
    previous.style.top = `-${previousScroll}px`;
    previous.classList.add('motion-leaving');
    incoming.classList.add('motion-entering');
    game.classList.add('is-transitioning');

    incoming.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });

    const duration = reduceMotion ? 240 : 580;
    const fadeOutEnd = .40;
    const fadeInStart = .44;
    const timing = { duration, fill: 'both' };
    animations.push(previous.animate([
      { opacity: 1, easing: 'ease-in' },
      { opacity: 0, offset: fadeOutEnd },
      { opacity: 0 }
    ], timing));
    animations.push(incoming.animate([
      { opacity: 0 },
      { opacity: 0, offset: fadeInStart, easing: 'ease-out' },
      { opacity: 1 }
    ], timing));

    if (!reduceMotion) {
      const direction = Math.sign(page - currentPage);
      previous.querySelectorAll(pageArtwork).forEach(art => {
        animations.push(art.animate([
          { transform: 'none' },
          { transform: `translateY(${-direction * 8}px) scale(.97)`, offset: fadeOutEnd },
          { transform: `translateY(${-direction * 8}px) scale(.97)` }
        ], timing));
      });
      const entrance = `translateY(${direction * 14}px) scale(.96)`;
      incoming.querySelectorAll(pageArtwork).forEach(art => {
        animations.push(art.animate([
          { transform: entrance },
          { transform: entrance, offset: fadeInStart, easing: 'cubic-bezier(.18,.7,.3,1)' },
          { transform: 'none' }
        ], timing));
      });

      const reveal = (element, start) => {
        const hidden = { opacity: 0, transform: 'translateY(5px)' };
        animations.push(element.animate([
          hidden,
          { ...hidden, offset: start, easing: 'ease-out' },
          { opacity: 1, transform: 'none' }
        ], timing));
      };
      incoming.querySelectorAll(pageText).forEach(element => reveal(element, .51));
      incoming.querySelectorAll(pageButtons).forEach((button, index) => {
        reveal(button, .56 + Math.min(index, 5) * .028);
      });
    }

    await Promise.allSettled(animations.map(animation => animation.finished));
  } finally {
    previous.classList.add('hidden');
    previous.classList.remove('motion-leaving');
    incoming.classList.remove('motion-entering');
    game.classList.remove('is-transitioning');
    previous.style.top = '';
    previous.inert = false;
    incoming.inert = false;
    animations.forEach(animation => animation.cancel());
    currentPage = page;
    if (page === 1) {
      musicToggle.hidden = true;
      setAudioPanel(false);
      pauseJourneyMusic();
      journeyMusic.currentTime = 0;
      restorationChime.pause();
    }
    transitioning = false;

    if (moveFocus) {
      incoming.tabIndex = -1;
      incoming.focus({ preventScroll: true });
    }
  }
}

function choose(page,index){
  if(transitioning || answerPending)return;
  answerPending=true;
  playChoiceSound();
  const picked=document.querySelector(`[data-page="${page}"] [data-choice="${index}"]`);
  if(picked){picked.classList.add('just-chosen');setTimeout(()=>picked.classList.remove('just-chosen'),330);}
  if(Object.hasOwn(answers,page))scores[answers[page]]--;
  answers[page]=index;
  scores[index]++;
  restoreSelections();
  window.setTimeout(() => {
    answerPending = false;
    showPage(page + 1);
  }, 120);
}
function resetGame(){
  if(transitioning)return;
  scores.fill(0);
  shuffleQuizChoices();
  resetCityReveal();
  districtChoices.clear();
  Object.keys(answers).forEach(key=>delete answers[key]);
  restoreSelections();
  showPage(1);
}
const musicToggle = document.getElementById('musicToggle');
const journeyMusic = document.getElementById('journeyMusic');
const audioPanel = document.getElementById('audioPanel');
const musicVolume = document.getElementById('musicVolume');
const musicVolumeValue = document.getElementById('musicVolumeValue');
const muteAudio = document.getElementById('muteAudio');

let musicFade = 0;
let musicFadeFrame = 0;
let musicPlaybackRequest = 0;

function updateMusicVolume() {
  journeyMusic.volume = musicFade * Number(musicVolume.value) / 100;
  musicVolumeValue.value = `${musicVolume.value}%`;
}
musicVolume.addEventListener('input', updateMusicVolume);
updateMusicVolume();
const restorationChime = document.getElementById('restorationChime');
const choiceSound = document.getElementById('choiceSound');
let musicEnabled = true;
const cityScene = document.getElementById('page23');
const restoreCityButton = document.getElementById('restoreCityButton');
const cityRevealPrompt = document.getElementById('cityRevealPrompt');
const cityRevealMessage = document.getElementById('cityRevealMessage');
const cityFinalQuestion = document.getElementById('cityFinalQuestion');
const cityFinalChoices = document.getElementById('cityFinalChoices');
let cityRevealTimer;
let cityHoldFrame;
let cityCharge = 0;
let cityHoldInput = null;

function updateCityCharge() {
  cityScene.style.setProperty('--city-charge', cityCharge);
}

function releaseCityHold() {
  cityHoldInput = null;
}

function animateCityCharge() {
  let previous = performance.now();
  function advance(now) {
    const elapsed = Math.min(50, Math.max(0, now - previous));
    previous = now;
    const change = cityHoldInput === null ? -elapsed / 1200 : elapsed / 1900;
    cityCharge = Math.max(0, Math.min(1, cityCharge + change));
    updateCityCharge();
    if (cityCharge >= 1) {
      cityHoldFrame = undefined;
      releaseCityHold();
      finishCityReveal();
    } else if (cityHoldInput !== null || cityCharge > 0) {
      cityHoldFrame = requestAnimationFrame(advance);
    } else {
      cityHoldFrame = undefined;
    }
  }
  cityHoldFrame = requestAnimationFrame(advance);
}

function startCityHold(input) {
  if (currentPage !== 23 || transitioning || restoreCityButton.disabled || cityHoldInput !== null) return false;
  cityHoldInput = input;
  if (cityHoldFrame === undefined) animateCityCharge();
  return true;
}

restoreCityButton.addEventListener('pointerdown', event => {
  if (event.button === 0 && event.isPrimary && startCityHold(event.pointerId)) {
    restoreCityButton.setPointerCapture(event.pointerId);
  }
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  restoreCityButton.addEventListener(type, event => {
    if (cityHoldInput === event.pointerId) releaseCityHold();
  });
}
restoreCityButton.addEventListener('keydown', event => {
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  if (!event.repeat) startCityHold(event.key);
});
restoreCityButton.addEventListener('keyup', event => {
  if (cityHoldInput === event.key) releaseCityHold();
});
restoreCityButton.addEventListener('blur', releaseCityHold);
window.addEventListener('blur', releaseCityHold);

function resetCityReveal() {
  clearTimeout(cityRevealTimer);
  cancelAnimationFrame(cityHoldFrame);
  cityHoldFrame = undefined;
  releaseCityHold();
  cityCharge = 0;
  updateCityCharge();
  cityScene.classList.remove('city-color-returned', 'city-question-visible');
  restoreCityButton.disabled = false;
  restoreCityButton.hidden = false;
  cityRevealPrompt.hidden = false;
  cityRevealMessage.hidden = true;
  cityFinalQuestion.hidden = true;
  cityFinalChoices.hidden = true;
}

restoreCityButton.addEventListener('click', event => {
  if (event.detail === 0 && currentPage === 23 && !transitioning && !restoreCityButton.disabled) {
    cancelAnimationFrame(cityHoldFrame);
    cityHoldFrame = undefined;
    releaseCityHold();
    cityCharge = 1;
    updateCityCharge();
    finishCityReveal();
  }
});

function finishCityReveal() {
  const moveFocus = document.activeElement === restoreCityButton;
  restoreCityButton.disabled = true;
  cityScene.classList.add('city-color-returned');
  if (musicEnabled) {
    restorationChime.currentTime = 0;
    restorationChime.play().catch(() => {});
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cityRevealTimer = setTimeout(() => {
    restoreCityButton.hidden = true;
    cityRevealPrompt.hidden = true;
    cityRevealMessage.hidden = false;
    cityFinalQuestion.hidden = false;
    cityFinalChoices.hidden = false;
    cityScene.classList.add('city-question-visible');
    if (moveFocus && currentPage === 23 && !transitioning) {
      cityFinalQuestion.focus({ preventScroll: true });
    }
  }, reducedMotion ? 0 : 1250);
}

function playChoiceSound() {
  if (!musicEnabled) return;
  choiceSound.currentTime = 0;
  choiceSound.play().catch(() => {});
}

function syncMusicToggle() {
  musicToggle.textContent = musicEnabled ? '♫' : '♫̸';
  muteAudio.setAttribute('aria-pressed', String(!musicEnabled));
}

function setAudioPanel(open) {
  audioPanel.hidden = !open;
  musicToggle.setAttribute('aria-expanded', String(open));
}

musicToggle.addEventListener('click', () => setAudioPanel(audioPanel.hidden));
document.addEventListener('click', event => {
  if (!audioPanel.hidden && !audioPanel.contains(event.target) && !musicToggle.contains(event.target)) {
    setAudioPanel(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.key !== 'Escape' || audioPanel.hidden) return;
  if (audioPanel.contains(document.activeElement)) musicToggle.focus();
  setAudioPanel(false);
});

muteAudio.addEventListener('click', () => {
  musicEnabled = !musicEnabled;
  syncMusicToggle();
  if (!musicEnabled) {
    restorationChime.pause();
    choiceSound.pause();
    pauseJourneyMusic();
  } else {
    fadeInJourneyMusic();
  }
});

function pauseJourneyMusic() {
  musicPlaybackRequest++;
  cancelAnimationFrame(musicFadeFrame);
  journeyMusic.pause();
}

function fadeInJourneyMusic() {
  const request = ++musicPlaybackRequest;
  cancelAnimationFrame(musicFadeFrame);
  musicFade = 0;
  updateMusicVolume();

  journeyMusic.play().then(() => {
    if (request !== musicPlaybackRequest) return;
    const started = performance.now();
    function fade(now) {
      const progress = Math.max(0, Math.min(1, (now - started) / 1800));
      musicFade = progress * progress * (3 - 2 * progress);
      updateMusicVolume();
      if (progress < 1) musicFadeFrame = requestAnimationFrame(fade);
    }
    musicFadeFrame = requestAnimationFrame(fade);
  }).catch(() => {});
}

function beginJourney(page) {
  musicToggle.hidden = false;
  if (musicEnabled) fadeInJourneyMusic();
  showPage(page);
}

const pagePicker = document.createElement('select');
pagePicker.className = 'page-picker';
pagePicker.setAttribute('aria-label', 'เลือกหน้า');
pages.forEach((_, index) => {
  const number = index + 1;
  pagePicker.add(new Option(`${String(number).padStart(2, '0')} / ${pages.length}`, number));
});

pages.forEach((id, index) => {
  const picker = pagePicker.cloneNode(true);
  const number = index + 1;
  picker.value = String(number);
  picker.addEventListener('change', () => {
    const destination = Number(picker.value);
    picker.value = String(number);
    if (transitioning || answerPending || destination === currentPage) return;
    if (currentPage === 1) {
      beginJourney(destination);
    } else {
      showPage(destination);
    }
  });
  document.getElementById(id).querySelector('[data-page-picker]').replaceWith(picker);
});

document.getElementById('startButton').addEventListener('click', () => beginJourney(2));
document.getElementById('nextButton').addEventListener('click',()=>showPage(3));
document.getElementById('backButton').addEventListener('click',()=>showPage(1));
document.getElementById('playButton').addEventListener('click',()=>showPage(4));
document.getElementById('backToStory').addEventListener('click',()=>showPage(2));
document.querySelectorAll('[data-next]').forEach(button=>button.addEventListener('click',()=>showPage(currentPage+1)));
document.querySelectorAll('[data-back]').forEach(button=>button.addEventListener('click',()=>showPage(currentPage === 16 && districtRoute().length === 1 ? 14 : currentPage - 1)));
function shuffleQuizChoices() {
  document.querySelectorAll('.choices').forEach(group => {
    const buttons = Array.from(group.children);
    if (!buttons.length || !buttons.every(button => button.hasAttribute('data-choice'))) return;
    for (let i = buttons.length - 1; i > 0; i--) {
      const swap = Math.floor(Math.random() * (i + 1));
      [buttons[i], buttons[swap]] = [buttons[swap], buttons[i]];
    }
    group.append(...buttons);
  });
}

shuffleQuizChoices();
document.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>choose(Number(button.closest('[data-page]').dataset.page),Number(button.dataset.choice))));
// บัตรผ่านนักเดินทาง: เก็บข้อมูลเฉพาะในหน้านี้ ไม่ส่งออกไปที่ใด
const travelerForm = document.getElementById('travelerForm');
const travelerNickname = travelerForm.elements.namedItem('nickname');
const adventurerCardName = document.getElementById('adventurerCardName');
function getTravelerName() {
  return travelerNickname.value.trim() || 'นักเดินทาง';
}

function updateAdventurerCard() {
  adventurerCardName.textContent = getTravelerName();
}
travelerNickname.addEventListener('input', updateAdventurerCard);
window.addEventListener('pageshow', updateAdventurerCard);
travelerForm.addEventListener('submit', event => {
  event.preventDefault();
  showPage(25);
});
const priorityBoxes = [...travelerForm.querySelectorAll('input[name="priority"]')];
priorityBoxes.forEach(box => box.addEventListener('change', () => {
  const selected = priorityBoxes.filter(input => input.checked);
  if (selected.length > 2) {
    box.checked = false;
    document.getElementById('priorityHint').textContent = 'เลือกได้สูงสุด 2 ข้อ';
  } else {
    document.getElementById('priorityHint').textContent = '';
  }
}));
document.getElementById('restartButton').addEventListener('click',()=>{
  travelerForm.reset();
  updateAdventurerCard();
  document.getElementById('priorityHint').textContent='';
  resetGame();
});
updateProgress(1, document.getElementById(pages[0]));

// เตรียมภาพทั้ง 6 ระดับล่วงหน้า ลดอาการกระตุกระหว่างเปลี่ยนฉาก
for (let i = 0; i <= 5; i++) {
  const image = new Image();
  image.src = `images/portal-${i}.png`;
  image.decode().catch(() => {});
}

// Load the five alternative district illustrations before the route is chosen.
districts.forEach(({art}) => {
  const image = new Image();
  image.src = `images/scenes/${art}.png`;
});

// เตรียมภาพผลลัพธ์ไว้ก่อนเปิดบันทึกนักผจญภัย
roles.forEach(({ portrait }) => {
  const image = new Image();
  image.src = portraitSource(portrait);
});
