/* ============================================================
   MINDALOT — app.js
   All interactions: navbar, scroll animations, counters,
   tabs, carousel, FAQ, modals, chatbot, quiz
   ============================================================ */

/* ── XSS helper ─────────────────────────────────────────── */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/* ── Toast notification ──────────────────────────────────── */
function showToast(message, type) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast toast-' + (type || 'info');
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

/* ── Navbar ─────────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

let _scrollTick = false;
window.addEventListener('scroll', () => {
  if (!_scrollTick) {
    requestAnimationFrame(() => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
      highlightNavLink();
      _scrollTick = false;
    });
    _scrollTick = true;
  }
});

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

function highlightNavLink() {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('href') === '#' + current);
  });
}

/* ── Smooth scroll helper ───────────────────────────────── */
function smoothScrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ── Scroll reveal ──────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── Counter animation ──────────────────────────────────── */
function animateCounter(el, target, suffix) {
  const isFloat = target % 1 !== 0;
  const duration = 1800;
  const start = performance.now();
  const update = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const val = isFloat ? (ease * target).toFixed(1) : Math.floor(ease * target).toLocaleString();
    el.textContent = val + (suffix || '');
    if (t < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target;
      const target = parseFloat(el.dataset.target);
      animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

// Hero trust counters — single observer handles all .trust-num elements
const trustObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target;
      const raw = parseFloat(el.dataset.count);
      if (raw >= 1000) {
        const duration = 1800;
        const start = performance.now();
        const update = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
          const val = ease * raw;
          el.textContent = val >= 1000 ? (val / 1000).toFixed(0) + 'K' : Math.floor(val).toLocaleString();
          if (t < 1) requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
      } else {
        animateCounter(el, raw);
      }
      trustObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.trust-num').forEach(el => trustObserver.observe(el));

/* ── Service tabs ───────────────────────────────────────── */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

/* ── Resource tabs ──────────────────────────────────────── */
document.querySelectorAll('.res-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.res-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.res-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('res-' + btn.dataset.res).classList.add('active');
  });
});

/* ── Testimonial carousel ───────────────────────────────── */
let carouselIndex = 0;
const track = document.getElementById('testiTrack');
const dotsContainer = document.getElementById('carouselDots');
const totalCards = document.querySelectorAll('.testi-card').length;
const visibleCards = () => window.innerWidth < 700 ? 1 : window.innerWidth < 1000 ? 2 : 3;

function buildDots() {
  if (!dotsContainer) return;
  dotsContainer.innerHTML = '';
  const pages = Math.ceil(totalCards / visibleCards());
  for (let i = 0; i < pages; i++) {
    const d = document.createElement('div');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.onclick = () => goToSlide(i);
    dotsContainer.appendChild(d);
  }
}

function goToSlide(idx) {
  if (!track || !dotsContainer) return;
  const vc = visibleCards();
  const pages = Math.ceil(totalCards / vc);
  carouselIndex = Math.max(0, Math.min(idx, pages - 1));
  const firstCard = track.querySelector('.testi-card');
  const cardW = firstCard ? firstCard.offsetWidth + 24 : 0;
  track.style.transform = `translateX(-${carouselIndex * vc * cardW}px)`;
  dotsContainer.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === carouselIndex));
}

function slideCarousel(dir) { goToSlide(carouselIndex + dir); }

if (track && dotsContainer) {
  buildDots();
  let _resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(() => { buildDots(); goToSlide(0); }, 150);
  });
}

// Auto-play — store reference so it can be cleared if needed
const _carouselInterval = setInterval(() => {
  const pages = Math.ceil(totalCards / visibleCards());
  goToSlide((carouselIndex + 1) % pages);
}, 5000);

/* ── FAQ accordion ──────────────────────────────────────── */
function toggleFaq(item) {
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

/* ── Video play placeholder ─────────────────────────────── */
function playVideo(card, title) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:3000;display:flex;align-items:center;justify-content:center;cursor:pointer;';
  overlay.innerHTML = `
    <div style="background:white;border-radius:20px;padding:40px;max-width:500px;width:90%;text-align:center;">
      <div style="font-size:3rem;margin-bottom:16px;">🎬</div>
      <h3 style="margin-bottom:8px;font-size:1.2rem;">${title}</h3>
      <p style="color:#4E7268;font-size:0.9rem;margin-bottom:24px;">This video is available on the MindALot app and YouTube channel.</p>
      <button onclick="this.closest('[style]').remove()" style="background:linear-gradient(135deg,#5E8F80,#85BAB0);color:white;border:none;border-radius:50px;padding:12px 28px;font-size:0.9rem;font-weight:600;cursor:pointer;">Close</button>
    </div>`;
  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  document.body.appendChild(overlay);
}

/* ── Booking Modal ──────────────────────────────────────── */
let selectedSessionType = 'chat';

// Chip single-select
document.querySelectorAll('#concernChips .bk-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('#concernChips .bk-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});

function pickCounselor(el) {
  document.querySelectorAll('#counselorPicker .bk-counselor-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
}

function bkGoStep(step) {
  const fill = document.getElementById('bkStepFill');
  const label = document.getElementById('bkStepLabel');
  ['bkA','bkB','bkC'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  const target = document.getElementById('bk' + step);
  if (target) { target.classList.remove('hidden'); }
  const map = { A: { pct: '33%', lbl: 'Step 1 of 3' }, B: { pct: '66%', lbl: 'Step 2 of 3' }, C: { pct: '100%', lbl: 'Step 3 of 3' } };
  if (fill && map[step]) fill.style.width = map[step].pct;
  if (label && map[step]) label.textContent = map[step].lbl;
}

function openBooking() {
  document.getElementById('bookingModal').classList.add('open');
  document.getElementById('step1').classList.remove('hidden');
  document.getElementById('step2').classList.add('hidden');
  bkGoStep('A');
  document.body.style.overflow = 'hidden';
}

function openBookingFor(counsellor) {
  openBooking();
  // Pre-select the counselor card
  document.querySelectorAll('#counselorPicker .bk-counselor-card').forEach(c => {
    c.classList.toggle('active', c.dataset.val === counsellor);
  });
}

function closeBooking() {
  document.getElementById('bookingModal').classList.remove('open');
  document.body.style.overflow = '';
}

function closeModal(e) {
  if (e.target.classList.contains('modal-overlay')) closeBooking();
}

function selectType(el, type) {
  document.querySelectorAll('.bk-stype-card').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  selectedSessionType = type;
}

function confirmBooking() {
  const name = document.getElementById('bName').value.trim() || 'Anonymous';
  const activeChip = document.querySelector('#concernChips .bk-chip.active');
  const concern = activeChip ? activeChip.dataset.val : 'Not specified';
  const activeCounselor = document.querySelector('#counselorPicker .bk-counselor-card.active');
  const counsellor = activeCounselor ? (activeCounselor.dataset.val || 'Auto-matched') : 'Auto-matched';
  const date = document.getElementById('bDate').value || 'Earliest available';
  const time = document.getElementById('bTime').value;
  const typeMap = { chat: '💬 Chat', voice: '🎧 Voice', video: '📹 Video' };

  document.getElementById('bookingSummary').innerHTML = `
    <div><strong>Name:</strong> ${escapeHTML(name)}</div>
    <div><strong>Concern:</strong> ${escapeHTML(concern)}</div>
    <div><strong>Counsellor:</strong> ${escapeHTML(counsellor)}</div>
    <div><strong>Date:</strong> ${escapeHTML(date)}</div>
    <div><strong>Time:</strong> ${escapeHTML(time)}</div>
    <div><strong>Session:</strong> ${typeMap[selectedSessionType] || ''}</div>
  `;
  document.getElementById('step1').classList.add('hidden');
  document.getElementById('step2').classList.remove('hidden');
}

/* ── Contact form ───────────────────────────────────────── */
function submitContact(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.textContent = '✓ Message Sent!';
  btn.style.background = 'linear-gradient(135deg,#3D6B5C,#5E8F80)';
  setTimeout(() => {
    btn.textContent = 'Send Message';
    btn.style.background = '';
    e.target.reset();
  }, 3000);
}

/* ── Quiz Modal ─────────────────────────────────────────── */
const quizData = {
  anxiety: {
    title: 'Anxiety Scale (GAD-7)',
    questions: [
      'Feeling nervous, anxious or on edge?',
      'Not being able to stop or control worrying?',
      'Worrying too much about different things?',
      'Trouble relaxing?',
      'Being so restless that it\'s hard to sit still?',
      'Becoming easily annoyed or irritable?',
      'Feeling afraid as if something awful might happen?'
    ],
    options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
    interpret: (score) => {
      if (score <= 4) return { level: 'Minimal Anxiety', color: '#22c55e', advice: 'You\'re doing well. Keep up your self-care routines.' };
      if (score <= 9) return { level: 'Mild Anxiety', color: '#F7971E', advice: 'Consider mindfulness practices. Speaking to a counsellor can help.' };
      if (score <= 14) return { level: 'Moderate Anxiety', color: '#EF4444', advice: 'We recommend booking a session with one of our counsellors.' };
      return { level: 'Severe Anxiety', color: '#991B1B', advice: 'Please connect with a counsellor as soon as possible. Help is here.' };
    }
  },
  depression: {
    title: 'Depression Screen (PHQ-9)',
    questions: [
      'Little interest or pleasure in doing things?',
      'Feeling down, depressed, or hopeless?',
      'Trouble falling or staying asleep, or sleeping too much?',
      'Feeling tired or having little energy?',
      'Poor appetite or overeating?',
      'Feeling bad about yourself or that you\'ve let people down?',
      'Trouble concentrating on things?',
      'Moving or speaking slowly — or being fidgety?',
      'Thoughts that you would be better off not existing?'
    ],
    options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
    interpret: (score) => {
      if (score <= 4) return { level: 'Minimal Depression', color: '#22c55e', advice: 'Keep checking in with yourself. You\'re doing okay.' };
      if (score <= 9) return { level: 'Mild Depression', color: '#F7971E', advice: 'Talking to someone can help. Consider a counselling session.' };
      if (score <= 19) return { level: 'Moderate Depression', color: '#EF4444', advice: 'Please speak with a counsellor. You don\'t have to face this alone.' };
      return { level: 'Severe Depression', color: '#991B1B', advice: 'Please reach out immediately. Our counsellors are available 24/7.' };
    }
  },
  burnout: {
    title: 'Burnout Index',
    questions: [
      'I feel emotionally drained by my work or studies.',
      'I feel used up at the end of the day.',
      'I feel tired when I get up and have to face another day.',
      'Working all day is a strain for me.',
      'I feel burned out from my work or studies.',
      'I feel frustrated by my work or studies.',
      'I feel I\'m working too hard.',
      'I feel that working directly with people puts too much stress on me.',
      'I feel like I\'m at the end of my rope.',
      'I have accomplished many worthwhile things in this job or role.'
    ],
    options: ['Never', 'Rarely', 'Sometimes', 'Often'],
    interpret: (score) => {
      if (score <= 10) return { level: 'Low Burnout', color: '#22c55e', advice: 'Great! Keep maintaining your work-life balance.' };
      if (score <= 20) return { level: 'Moderate Burnout', color: '#F7971E', advice: 'Take time for yourself. Small breaks make a big difference.' };
      return { level: 'High Burnout', color: '#EF4444', advice: 'You need support. Please connect with a counsellor today.' };
    }
  },
  stress: {
    title: 'Stress Resilience Check',
    questions: [
      'In the last month, how often have you been upset because of something that happened unexpectedly?',
      'How often have you felt unable to control important things in your life?',
      'How often have you felt nervous and stressed?',
      'How often have you felt difficulties were piling up so high that you could not overcome them?',
      'How often have you been able to control irritations in your life?',
      'How often have you felt that things were going your way?',
      'How often have you been able to control the way you spend your time?',
      'How often have you felt confident about your ability to handle personal problems?'
    ],
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often'],
    interpret: (score) => {
      if (score <= 8) return { level: 'High Resilience', color: '#22c55e', advice: 'You handle stress well. Keep building on your coping strategies.' };
      if (score <= 16) return { level: 'Moderate Resilience', color: '#F7971E', advice: 'There\'s room to grow. Our resources can help strengthen your resilience.' };
      return { level: 'Low Resilience', color: '#EF4444', advice: 'Stress is taking a toll. Speaking with a counsellor can help you build coping skills.' };
    }
  }
};

let currentQuiz = null;
let quizAnswers = [];
let currentQuestion = 0;

function startQuiz(type) {
  currentQuiz = quizData[type];
  quizAnswers = [];
  currentQuestion = 0;
  document.getElementById('quizModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  renderQuestion();
}

function renderQuestion() {
  const q = currentQuiz;
  const total = q.questions.length;
  const progress = ((currentQuestion) / total) * 100;
  document.getElementById('quizContent').innerHTML = `
    <h2 style="font-size:1.3rem;font-weight:700;margin-bottom:8px;">${q.title}</h2>
    <p style="font-size:0.82rem;color:#4E7268;margin-bottom:20px;">Question ${currentQuestion + 1} of ${total}</p>
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${progress}%"></div></div>
    <div class="quiz-question">${q.questions[currentQuestion]}</div>
    <div class="quiz-options">
      ${q.options.map((opt, i) => `
        <div class="quiz-option ${quizAnswers[currentQuestion] === i ? 'selected' : ''}" onclick="selectAnswer(${i})">${opt}</div>
      `).join('')}
    </div>
    <div style="display:flex;gap:12px;">
      ${currentQuestion > 0 ? '<button onclick="quizPrev()" style="flex:1;padding:12px;border:1px solid #EDD5BE;border-radius:50px;cursor:pointer;font-size:0.9rem;background:white;">← Back</button>' : ''}
      <button onclick="quizNext()" style="flex:2;padding:12px;background:linear-gradient(135deg,#5E8F80,#85BAB0);color:white;border:none;border-radius:50px;cursor:pointer;font-size:0.9rem;font-weight:600;">${currentQuestion < total - 1 ? 'Next →' : 'See Results'}</button>
    </div>
  `;
}

function selectAnswer(i) {
  quizAnswers[currentQuestion] = i;
  document.querySelectorAll('.quiz-option').forEach((o, idx) => o.classList.toggle('selected', idx === i));
}

function quizNext() {
  if (quizAnswers[currentQuestion] === undefined) {
    showToast('Please select an answer to continue.', 'warning');
    return;
  }
  if (currentQuestion < currentQuiz.questions.length - 1) {
    currentQuestion++;
    renderQuestion();
  } else {
    showQuizResult();
  }
}

function quizPrev() {
  currentQuestion--;
  renderQuestion();
}

function showQuizResult() {
  const score = quizAnswers.reduce((a, b) => a + b, 0);
  const result = currentQuiz.interpret(score);
  document.getElementById('quizContent').innerHTML = `
    <div class="quiz-result">
      <div class="quiz-result-score" style="color:${result.color}">${score}</div>
      <h3>${result.level}</h3>
      <p>${result.advice}</p>
      <button onclick="openBooking();closeQuizModal();" class="btn-primary" style="margin:0 auto 16px;">Book a Free Session</button>
      <br>
      <button onclick="closeQuizModal()" style="background:none;border:none;color:#4E7268;cursor:pointer;font-size:0.9rem;">Close</button>
    </div>
  `;
}

function closeQuiz(e) { if (e.target.classList.contains('modal-overlay')) closeQuizModal(); }
function closeQuizModal() {
  document.getElementById('quizModal').classList.remove('open');
  document.body.style.overflow = '';
}

/* ── Counselor modal ─────────────────────────────────────── */
function openCounselorModal(id) {
  const data = {
    priya: { name: 'Dr. Priya Sharma', spec: 'Anxiety · Depression · Relationships', exp: '8 years', approach: 'CBT & DBT', lang: 'Hindi, English', bio: 'Dr. Priya specialises in helping individuals navigate anxiety, depression, and relationship challenges using evidence-based therapies. She has worked with over 1,200 clients across India and Southeast Asia.' },
    rahul: { name: 'Rahul Menon', spec: 'Stress · Career · Academic Pressure', exp: '6 years', approach: 'Solution-Focused Therapy', lang: 'Malayalam, English, Tamil', bio: 'Rahul brings a practical, goal-oriented approach to counselling. He especially enjoys working with students and young professionals navigating high-pressure environments.' },
    ananya: { name: 'Dr. Ananya Bose', spec: 'Trauma · PTSD · Grief', exp: '12 years', approach: 'EMDR & Trauma-Focused CBT', lang: 'Bengali, English', bio: 'With over a decade of experience, Dr. Ananya is one of India\'s leading trauma-informed therapists. She helps clients process difficult past experiences and rebuild a sense of safety.' },
    vivek: { name: 'Vivek Nair', spec: 'Addiction · Self-Esteem · Identity', exp: '9 years', approach: 'Mindfulness-Based Therapy', lang: 'Kannada, English, Hindi', bio: 'Vivek uses mindfulness and acceptance-based approaches to help clients understand themselves more deeply and build lasting self-worth and identity.' }
  };
  const c = data[id];
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.style.zIndex = '2500';
  overlay.innerHTML = `
    <div class="modal-box" style="max-width:480px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove();document.body.style.overflow=''">✕</button>
      <div style="margin-bottom:24px;">
        <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#5E8F80,#85BAB0);margin-bottom:16px;display:flex;align-items:center;justify-content:center;font-size:2rem;">👤</div>
        <h2 style="margin-bottom:4px;">${c.name}</h2>
        <div style="color:#5E8F80;font-weight:600;font-size:0.9rem;margin-bottom:12px;">${c.spec}</div>
        <p style="color:#4E7268;font-size:0.9rem;line-height:1.7;margin-bottom:20px;">${c.bio}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px;">
          <div style="background:#E4EEE9;border-radius:10px;padding:14px;font-size:0.82rem;color:#4E7268;"><strong style="display:block;color:#162820;margin-bottom:2px;">Experience</strong>${c.exp}</div>
          <div style="background:#E4EEE9;border-radius:10px;padding:14px;font-size:0.82rem;color:#4E7268;"><strong style="display:block;color:#162820;margin-bottom:2px;">Approach</strong>${c.approach}</div>
          <div style="background:#E4EEE9;border-radius:10px;padding:14px;font-size:0.82rem;color:#4E7268;grid-column:1/-1;"><strong style="display:block;color:#162820;margin-bottom:2px;">Languages</strong>${c.lang}</div>
        </div>
        <button class="btn-primary full-width" onclick="this.closest('.modal-overlay').remove();document.body.style.overflow='';openBookingFor('${c.name}')">Book a Session with ${c.name.split(' ')[0]}</button>
      </div>
    </div>`;
  overlay.onclick = e => { if (e.target === overlay) { overlay.remove(); document.body.style.overflow = ''; } };
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
}

/* ============================================================
   CHATBOT
   ============================================================ */
const chatBody = document.getElementById('chatBody');
const chatInput = document.getElementById('chatInput');
const quickReplies = document.getElementById('quickReplies');
const fabBadge = document.getElementById('fabBadge');

let chatOpen = false;
let chatState = 'welcome';
let bookingData = {};

function toggleChat() {
  chatOpen = !chatOpen;
  const win = document.getElementById('chatWindow');
  win.classList.toggle('open', chatOpen);
  if (chatOpen) {
    fabBadge.style.display = 'none';
    if (chatBody.children.length === 0) initChat();
    setTimeout(() => chatInput.focus(), 300);
  }
}

function initChat() {
  setTimeout(() => botMsg("Hi there! 👋 I'm MindBot, your wellness companion. How can I help you today?"), 400);
  setTimeout(() => showQuickReplies([
    '💬 Talk to a Counsellor',
    '📅 Book an Appointment',
    '💡 What is MindALot?',
    '🔒 Is it really anonymous?',
    '💰 What does it cost?',
    '🌐 Languages supported'
  ]), 900);
}

function botMsg(text, delay = 0) {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  setTimeout(() => {
    // Typing indicator
    const typing = document.createElement('div');
    typing.className = 'chat-msg bot';
    typing.id = 'typing-indicator';
    typing.innerHTML = `<div class="msg-avatar">🧠</div><div class="msg-bubble"><span class="bubble-typing"><span></span><span></span><span></span></span></div>`;
    chatBody.appendChild(typing);
    chatBody.scrollTop = chatBody.scrollHeight;
    setTimeout(() => {
      typing.remove();
      const msg = document.createElement('div');
      msg.className = 'chat-msg bot';
      msg.innerHTML = `<div class="msg-avatar">🧠</div><div><div class="msg-bubble">${text}</div><div class="msg-time">${now}</div></div>`;
      chatBody.appendChild(msg);
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 700);
  }, delay);
}

function userMsg(text) {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const msg = document.createElement('div');
  msg.className = 'chat-msg user';
  msg.innerHTML = `<div><div class="msg-bubble">${escapeHTML(text)}</div><div class="msg-time">${now}</div></div>`;
  chatBody.appendChild(msg);
  chatBody.scrollTop = chatBody.scrollHeight;
  clearQuickReplies();
}

function showQuickReplies(options) {
  clearQuickReplies();
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'qr-btn';
    btn.textContent = opt;
    btn.onclick = () => handleUserInput(opt);
    quickReplies.appendChild(btn);
  });
}

function clearQuickReplies() { quickReplies.innerHTML = ''; }

function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  handleUserInput(text);
}

function handleChatKey(e) {
  if (e.key === 'Enter') sendMessage();
}

function handleUserInput(text) {
  userMsg(text);
  const lower = text.toLowerCase();

  // Booking flow
  if (chatState === 'book_name') {
    bookingData.name = text;
    chatState = 'book_concern';
    botMsg(`Nice to meet you, ${escapeHTML(text)}! 😊 What brings you here today?`, 400);
    setTimeout(() => showQuickReplies(['Anxiety / Worry', 'Stress / Burnout', 'Depression', 'Relationship Issues', 'Academic Pressure', 'Grief / Loss', 'Something else']), 1200);
    return;
  }
  if (chatState === 'book_concern') {
    bookingData.concern = text;
    chatState = 'book_type';
    botMsg('Got it. How would you like your session?', 400);
    setTimeout(() => showQuickReplies(['💬 Text Chat', '🎧 Voice Call', '📹 Video Call']), 1200);
    return;
  }
  if (chatState === 'book_type') {
    bookingData.type = text;
    chatState = 'book_time';
    botMsg('When works best for you?', 400);
    setTimeout(() => showQuickReplies(['Morning (8am–12pm)', 'Afternoon (12pm–5pm)', 'Evening (5pm–9pm)', 'ASAP – any time!']), 1200);
    return;
  }
  if (chatState === 'book_time') {
    bookingData.time = text;
    chatState = 'book_email';
    botMsg('Almost done! Would you like a confirmation sent to you? Share your email (or skip by typing "skip").', 400);
    return;
  }
  if (chatState === 'book_email') {
    bookingData.email = text.toLowerCase() === 'skip' ? 'Not provided' : text;
    chatState = 'welcome';
    confirmChatBooking();
    return;
  }

  // Intent matching
  if (lower.includes('book') || lower.includes('appointment') || lower.includes('session') || lower.includes('counsellor') || lower.includes('talk')) {
    chatState = 'book_name';
    botMsg("I'll help you book a session right away! 📅<br>First, what should I call you? (any name or alias works — we keep things anonymous!)");
    return;
  }
  if (lower.includes('what is mindalot') || lower.includes('about') || lower.includes('what do you do')) {
    botMsg("MindALot is a 24/7 mental wellness platform 🧠<br><br>You can:<br>• Chat with licensed counsellors<br>• Track your mood & set goals<br>• Access expert videos, podcasts & quizzes<br>• Stay 100% anonymous throughout");
    setTimeout(() => showQuickReplies(['📅 Book a Session', '💰 Pricing?', '🔒 Is it anonymous?']), 1200);
    return;
  }
  if (lower.includes('anon') || lower.includes('privacy') || lower.includes('safe') || lower.includes('identity')) {
    botMsg("🔒 Yes — completely anonymous!<br><br>You never need to share your real name or email. Counsellors only see what <em>you</em> choose to share. All sessions are end-to-end encrypted, and we are HIPAA compliant.");
    setTimeout(() => showQuickReplies(['📅 Book a Session', '💡 How does it work?']), 1200);
    return;
  }
  if (lower.includes('cost') || lower.includes('price') || lower.includes('free') || lower.includes('paid') || lower.includes('money')) {
    botMsg("💰 Pricing depends on your plan:<br><br>• <strong>Individual sessions</strong> start from ₹499<br>• <strong>Institutional/Corporate access</strong> is subscription-based<br>• <strong>First session</strong> is often subsidised through partner institutions<br><br>Shall I connect you with our team for exact pricing?");
    setTimeout(() => showQuickReplies(['📅 Book Intro Session', '📧 Contact Team']), 1200);
    return;
  }
  if (lower.includes('language') || lower.includes('hindi') || lower.includes('tamil') || lower.includes('telugu')) {
    botMsg("🌐 We support 12 Indian languages:<br>Hindi, English, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia & Assamese.<br><br>Our counsellors are matched based on your language preference.");
    setTimeout(() => showQuickReplies(['📅 Book a Session']), 1200);
    return;
  }
  if (lower.includes('how') && (lower.includes('work') || lower.includes('start') || lower.includes('begin'))) {
    botMsg("It's super simple! 🎯<br><br><strong>Step 1:</strong> Choose an alias (stay anonymous)<br><strong>Step 2:</strong> We match you with the right counsellor<br><strong>Step 3:</strong> Start chatting / talking immediately<br><br>No forms. No waiting rooms. No judgement.");
    setTimeout(() => showQuickReplies(['📅 Book Now', '🔒 Privacy?']), 1200);
    return;
  }
  if (lower.includes('contact') || lower.includes('email') || lower.includes('phone')) {
    botMsg("You can reach us at:<br><br>📧 info@mindalot.care<br>📞 +91-96062-58596<br>💬 WhatsApp: +91-99006-55784<br>📍 Rajajinagar, Bengaluru");
    setTimeout(() => showQuickReplies(['📅 Book a Session', '🏠 Back to Menu']), 1200);
    return;
  }
  if (lower.includes('corporate') || lower.includes('company') || lower.includes('employee') || lower.includes('hr') || lower.includes('organisation')) {
    botMsg("🏢 We offer corporate wellness solutions including:<br>• Anonymous 24/7 counselling for employees<br>• HR dashboard with anonymised insights<br>• Burnout reduction programs<br><br>Want to schedule a demo for your organisation?");
    setTimeout(() => showQuickReplies(['📅 Schedule Demo', '📧 Request Deck']), 1200);
    return;
  }
  if (lower.includes('university') || lower.includes('college') || lower.includes('student') || lower.includes('institution')) {
    botMsg("🎓 We partner with universities and schools to provide students with instant, anonymous mental health support — without adding to your counselling staff headcount.<br><br>Trusted by 50+ institutions across India.");
    setTimeout(() => showQuickReplies(['📅 Book Demo', '📧 Contact Us']), 1200);
    return;
  }
  if (lower.includes('crisis') || lower.includes('suicid') || lower.includes('harm') || lower.includes('emergency')) {
    botMsg("🆘 <strong>If you are in immediate danger, please call emergency services (112) or a crisis line:</strong><br><br>• iCall: <strong>9152987821</strong><br>• Vandrevala Foundation: <strong>1860-2662-345</strong><br>• SNEHI: <strong>044-24640050</strong><br><br>You can also book a session right now and a counsellor will connect with you immediately.");
    setTimeout(() => showQuickReplies(['📅 Connect Now']), 1200);
    return;
  }
  if (lower.includes('menu') || lower.includes('help') || lower.includes('start') || lower === 'hi' || lower === 'hello' || lower === 'hey') {
    botMsg("Here's what I can help you with 😊");
    setTimeout(() => showQuickReplies(['📅 Book a Session', '💡 About MindALot', '🔒 Privacy & Anonymity', '💰 Pricing', '🌐 Languages', '📞 Contact Us', '🆘 Crisis Support']), 1200);
    return;
  }
  if (lower.includes('thank')) {
    botMsg("You're so welcome! 💙 Remember — reaching out is the bravest thing you can do. Is there anything else I can help you with?");
    setTimeout(() => showQuickReplies(['📅 Book a Session', '🏠 Main Menu']), 1200);
    return;
  }
  if (lower.includes('back to menu') || lower.includes('main menu')) {
    botMsg("Sure! What would you like to know? 😊");
    setTimeout(() => showQuickReplies(['📅 Book a Session', '💡 About MindALot', '🔒 Privacy', '💰 Pricing', '📞 Contact']), 1200);
    return;
  }
  if (lower.includes('schedule demo') || lower.includes('request deck')) {
    chatState = 'book_name';
    botMsg("Happy to help set up a demo! Let me collect a few details first. What's your name?");
    return;
  }

  // Fallback
  botMsg("I'm not quite sure about that — but I'm always learning! 😊<br><br>Here's what I can help with:");
  setTimeout(() => showQuickReplies(['📅 Book a Session', '💡 About MindALot', '🔒 Privacy', '💰 Pricing', '📞 Contact', '🆘 Crisis Support']), 1200);
}

function confirmChatBooking() {
  botMsg(`✅ <strong>Booking Confirmed!</strong><br><br>
  <strong>Name:</strong> ${escapeHTML(bookingData.name)}<br>
  <strong>Concern:</strong> ${escapeHTML(bookingData.concern)}<br>
  <strong>Session Type:</strong> ${escapeHTML(bookingData.type)}<br>
  <strong>Time Preference:</strong> ${escapeHTML(bookingData.time)}<br>
  <strong>Email:</strong> ${escapeHTML(bookingData.email)}<br><br>
  A counsellor will be ready for you. Take a deep breath — you've taken a brave step today. 💙`);

  setTimeout(() => {
    botMsg("Is there anything else I can help you with?", 400);
    setTimeout(() => showQuickReplies(['🏠 Main Menu', '🔒 Privacy Info', '📞 Contact Us']), 1200);
  }, 1500);

  bookingData = {};
}

/* ── Particles background ─────────────────────────────── */
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 6 + 3;
    p.style.cssText = `
      position:absolute;
      width:${size}px;height:${size}px;
      background:rgba(94,143,128,${Math.random() * 0.25 + 0.04});
      border-radius:50%;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      animation:floatParticle ${Math.random() * 8 + 6}s ease-in-out infinite;
      animation-delay:${Math.random() * -10}s;
    `;
    container.appendChild(p);
  }
  const style = document.createElement('style');
  style.textContent = `@keyframes floatParticle {
    0%,100%{transform:translateY(0) translateX(0) rotate(0deg);}
    33%{transform:translateY(-${Math.random()*30+10}px) translateX(${Math.random()*20-10}px) rotate(120deg);}
    66%{transform:translateY(${Math.random()*20}px) translateX(${Math.random()*20-10}px) rotate(240deg);}
  }`;
  document.head.appendChild(style);
}
createParticles();

/* ── Mood Widget ────────────────────────────────────────── */
const moodMessages = {
  'Struggling': "I hear you. That takes courage to admit. 💙 Would you like to talk to a counsellor right now?",
  'Low':        "Thanks for checking in. A counsellor can help — even a short chat makes a difference.",
  'Okay':       "Okay is a great starting point! Keep tracking — small shifts add up. 🌱",
  'Good':       "Glad you're feeling good today! Keep the momentum going. 💪",
  'Great':      "That's wonderful! Celebrate the good days — and keep building on them! 🌟"
};

function selectMood(el, emoji, label) {
  document.querySelectorAll('.mood-emoji-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  const prompt = document.getElementById('moodPrompt');
  prompt.textContent = moodMessages[label] || 'Mood logged!';
  prompt.style.background = 'linear-gradient(135deg, #E4EEE9, #D8EDE7)';
  prompt.style.color = '#162820';
  prompt.style.fontWeight = '500';
  // animate the today bar
  const todayBar = document.querySelector('.mcp-today .mcp-bar');
  if (todayBar) {
    const heights = { 'Struggling': '15%', 'Low': '30%', 'Okay': '55%', 'Good': '75%', 'Great': '95%' };
    todayBar.style.height = heights[label] || '70%';
  }
}

function initMoodWidget() {
  const dateEl = document.getElementById('mwDate');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  }
}


/* ── Init on load ──────────────────────────────────────── */
window.addEventListener('load', () => {
  // Show chatbot badge after 3 seconds
  setTimeout(() => {
    if (!chatOpen) fabBadge.style.display = 'flex';
  }, 3000);
  // Init mood widget
  initMoodWidget();
});
