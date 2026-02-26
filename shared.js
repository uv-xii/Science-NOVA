// ===== SCIENCENOVA SHARED JS =====

// Mobile nav toggle
function toggleNav() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// Highlight active nav link
(function setActiveLink() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
})();

// Fade-in on scroll
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

// Navbar shadow on scroll
window.addEventListener('scroll', () => {
  document.querySelector('.navbar').style.boxShadow =
    window.scrollY > 10 ? '0 4px 30px rgba(0,0,0,.5)' : 'none';
});

// Generic quiz handler
function setupQuiz(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll('.quiz-card').forEach(card => {
    const options = card.querySelectorAll('.quiz-option');
    const feedback = card.querySelector('.quiz-feedback');
    const correct = card.dataset.correct;
    options.forEach(opt => {
      opt.addEventListener('click', () => {
        if (card.dataset.answered) return;
        card.dataset.answered = '1';
        const chosen = opt.dataset.value;
        options.forEach(o => {
          if (o.dataset.value === correct) o.classList.add('correct');
          else if (o === opt) o.classList.add('wrong');
          o.style.pointerEvents = 'none';
        });
        feedback.textContent = chosen === correct
          ? '✅ Correct! ' + (card.dataset.explanation || '')
          : '❌ Not quite. ' + (card.dataset.explanation || '');
        feedback.style.color = chosen === correct ? 'var(--green)' : '#ff5c7a';
      });
    });
  });
}

// Mouse glow on cards
document.querySelectorAll('.topic-card, .article-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
    card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
  });
});

// ===== CANVAS PARTICLE SYSTEM =====
(function initParticles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'science-canvas';
  document.body.insertBefore(canvas, document.body.firstChild);
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Science symbols to drift
  const SYMBOLS = ['H₂O','CO₂','E=mc²','∑','∞','Δ','λ','π','Ψ','⚛','∇','∫','α','β','γ','⚡','🔬','🧬','⚗️','☢'];

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x = Math.random() * canvas.width;
      this.y = init ? Math.random() * canvas.height : canvas.height + 20;
      this.size = 10 + Math.random() * 10;
      this.speed = 0.2 + Math.random() * 0.5;
      this.opacity = 0;
      this.targetOpacity = 0.08 + Math.random() * 0.18;
      this.drift = (Math.random() - 0.5) * 0.3;
      this.symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      this.color = ['#00d4b4','#ff8c32','#4ecb71','#5b8def','#a855f7'][Math.floor(Math.random()*5)];
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.01;
    }
    update() {
      this.y -= this.speed;
      this.x += this.drift;
      this.rotation += this.rotSpeed;
      if (this.y > canvas.height * 0.8) {
        this.opacity = Math.min(this.opacity + 0.005, this.targetOpacity);
      } else if (this.y < canvas.height * 0.15) {
        this.opacity = Math.max(this.opacity - 0.008, 0);
      }
      if (this.y < -30) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.font = `${this.size}px monospace`;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.fillText(this.symbol, 0, 0);
      ctx.restore();
    }
  }

  class ConnectionNode {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = 2 + Math.random() * 2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
  }

  const particles = Array.from({length: 22}, () => new Particle());
  const nodes = Array.from({length: 40}, () => new ConnectionNode());

  function drawConnections() {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,212,180,${(1 - dist/120) * 0.07})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();

          // Draw node dots
          ctx.beginPath();
          ctx.fillStyle = `rgba(0,212,180,${(1 - dist/120) * 0.25})`;
          ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI*2);
          ctx.fill();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    nodes.forEach(n => { n.update(); });
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
})();

// ===== SKILL BARS ANIMATION =====
(function animateSkillBars() {
  const barObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.skill-fill').forEach(bar => {
          bar.style.width = bar.dataset.width || '80%';
        });
        barObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.skill-bar-wrap').forEach(el => barObserver.observe(el));
})();

// ===== FORMULA TICKER INIT =====
(function initTicker() {
  const ticker = document.getElementById('formula-ticker');
  if (!ticker) return;
  const formulas = [
    'E = mc²  ·  F = ma  ·  PV = nRT  ·  E = hf  ·  a² + b² = c²  ·  ' +
    'ΔG = ΔH - TΔS  ·  pH = -log[H⁺]  ·  v = fλ  ·  KE = ½mv²  ·  ' +
    'F = Gm₁m₂/r²  ·  DNA → RNA → Protein  ·  6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂  ·  '
  ];
  ticker.querySelector('.ticker-inner').textContent = formulas[0].repeat(3);
})();

// ===== FLOATING EMOJI MOLECULES =====
(function spawnMolecules() {
  const emojis = ['⚛️','🧬','🔬','⚗️','🌍','💧','⚡','🧪','☀️','🔭','🧫','🧲'];
  function spawn() {
    const el = document.createElement('div');
    el.className = 'molecule-float';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.cssText = `
      left: ${Math.random() * 95}vw;
      font-size: ${14 + Math.random() * 18}px;
      animation-duration: ${12 + Math.random() * 20}s;
      animation-delay: ${Math.random() * 4}s;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 36000);
  }
  spawn();
  setInterval(spawn, 3500);
})();

// Call setupQuiz on pages that have quizzes
document.addEventListener('DOMContentLoaded', () => {
  setupQuiz('quiz-section');
});

// ===== ROTATING SCIENCE FACTS =====
(function initFactRotator() {
  const facts = [
    "Light travels at 299,792,458 metres per second — fast enough to circle Earth 7.5 times in one second! 🌍",
    "A teaspoon of a neutron star would weigh about 10 million tonnes on Earth. ⭐",
    "Human DNA is 98.7% identical to chimpanzee DNA, yet we look very different. 🧬",
    "The human body contains roughly 37 trillion cells — each with a full copy of your DNA. 🔬",
    "Lightning is 5× hotter than the surface of the Sun (30,000K vs 5,778K). ⚡",
    "Water is the only substance that naturally exists as solid, liquid, and gas on Earth. 💧",
    "An atom is 99.9999999999999% empty space. You are mostly emptiness! ⚛️",
    "The Amazon rainforest produces about 20% of the world's oxygen supply. 🌿",
    "There are more possible chess games than atoms in the observable universe. ♟️",
    "Octopuses have three hearts, blue blood, and nine brains (one central + one per arm). 🐙",
    "One tablespoon of honey represents the lifetime work of 12 bees. 🍯",
    "The Milky Way galaxy contains 200–400 billion stars, and there are 2 trillion galaxies. 🌌",
  ];

  const el = document.getElementById('rotating-fact');
  const dotsEl = document.getElementById('fact-dots');
  if (!el) return;

  let current = 0;

  // Build dots
  facts.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.style.cssText = `width:6px;height:6px;border-radius:50%;background:${i===0?'var(--accent)':'rgba(255,255,255,.2)'};transition:background .3s`;
    dotsEl.appendChild(dot);
  });

  function show(idx) {
    el.style.opacity = '0';
    setTimeout(() => {
      el.textContent = facts[idx];
      el.style.opacity = '1';
      [...dotsEl.children].forEach((d, i) => {
        d.style.background = i === idx ? 'var(--accent)' : 'rgba(255,255,255,.2)';
      });
    }, 500);
  }

  show(0);
  setInterval(() => {
    current = (current + 1) % facts.length;
    show(current);
  }, 5000);
})();
