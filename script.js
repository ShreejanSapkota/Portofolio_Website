/* ==========================================================================
   Shreejan Sapkota — Portfolio Interactions
   No build step or external JS dependencies required.
   ========================================================================== */

document.documentElement.classList.add('js');

/**
 * Real planned projects from your previous portfolio.
 * Add completed projects or new ideas to this array anytime.
 */
const PROJECTS = [
  {
    id: 'nepalese-stock-portfolio-tracker',
    index: '01',
    status: 'Planned',
    title: 'Nepalese Stock Portfolio Tracker',
    category: 'web',
    badge: 'Web App',
    theme: 'sky',
    icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    summary:
      'A web dashboard to track personal stock investments, calculate dividends, and visualize portfolio performance over time.',
    highlights: [
      'Track holdings, buy prices, and realized/unrealized gains',
      'Dividend and bonus share calculation tailored for NEPSE investors',
      'Interactive performance charts to review growth over time',
    ],
    tags: ['JavaScript', 'CSS / Tailwind', 'Data Visualization'],
    repoUrl: 'https://github.com/ShreejanSapkota',
  },
  {
    id: 'automated-data-scraper-analyzer',
    index: '02',
    status: 'Planned',
    title: 'Automated Data Scraper & Analyzer',
    category: 'python',
    badge: 'Python / Data',
    theme: 'yellow',
    icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-3 3"></path></svg>`,
    summary:
      'A Python script utilizing Pandas and BeautifulSoup to pull real-time economic data and generate clean, actionable insights.',
    highlights: [
      'Automated collection and cleaning of public economic datasets',
      'Structured analysis tables and trend summaries using Pandas',
      'Exportable reports ready for charts or further study',
    ],
    tags: ['Python', 'Pandas', 'BeautifulSoup'],
    repoUrl: 'https://github.com/ShreejanSapkota',
  },
];

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

/* --------------------------------------------------------------------------
   Theme Toggle (Dark by default, matching previous portfolio)
   -------------------------------------------------------------------------- */

(function initTheme() {
  const toggle = $('#theme-toggle');
  const meta = $('#theme-color-meta');
  if (!toggle) return;

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#f8fafc' : '#0b0f19');
    }
    toggle.setAttribute(
      'aria-label',
      theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
    );
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch (e) {}
  });
})();

/* --------------------------------------------------------------------------
   Header Scroll State & Mobile Navigation
   -------------------------------------------------------------------------- */

(function initHeader() {
  const header = $('#site-header');
  const menuToggle = $('#menu-toggle');
  const nav = $('#site-nav');

  function updateScrollState() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
  }
  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });

  if (!menuToggle || !nav) return;

  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    nav.classList.toggle('is-open', open);
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
  });

  $$('.nav-link', nav).forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
})();

/* --------------------------------------------------------------------------
   Live Kathmandu Time (Asia/Kathmandu, UTC+05:45)
   -------------------------------------------------------------------------- */

(function initNepalTime() {
  const el = $('#nepal-time');
  if (!el) return;

  function update() {
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      el.textContent = `Kathmandu, Nepal · ${formatted} NPT`;
    } catch (e) {
      el.textContent = 'Kathmandu, Nepal';
    }
  }

  update();
  setInterval(update, 30000);
})();

/* --------------------------------------------------------------------------
   Projects Rendering, Filtering & Modal
   -------------------------------------------------------------------------- */

(function initProjects() {
  const grid = $('#projects-grid');
  const filterButtons = $$('.filter-btn');
  const modal = $('#project-modal');
  const modalClose = $('#modal-close');
  const modalDismiss = $('#modal-dismiss');
  if (!grid || !modal) return;

  // Update category counts
  const counts = {
    all: PROJECTS.length,
    web: PROJECTS.filter((p) => p.category === 'web').length,
    python: PROJECTS.filter((p) => p.category === 'python').length,
  };
  Object.entries(counts).forEach(([key, value]) => {
    const badge = $(`[data-count="${key}"]`);
    if (badge) badge.textContent = String(value);
  });

  let lastFocusedEl = null;

  function renderProjects(filter = 'all') {
    const filtered =
      filter === 'all'
        ? PROJECTS
        : PROJECTS.filter((project) => project.category === filter);

    grid.innerHTML = filtered
      .map(
        (project) => `
      <article class="project-card">
        <button
          type="button"
          class="project-trigger"
          data-project-id="${project.id}"
          aria-label="View roadmap details for ${project.title}"
        >
          <div class="project-art project-art--${project.theme}" aria-hidden="true">
            <span class="project-art-icon">${project.icon}</span>
            <span class="project-art-badge">${project.badge}</span>
          </div>
          <div class="project-body">
            <div class="project-meta">
              <span>${project.index}</span>
              <span class="status-planned">● ${project.status}</span>
            </div>
            <h3 class="project-title">${project.title}</h3>
            <p class="project-desc">${project.summary}</p>
            <div class="project-tags">
              ${project.tags.map((tag) => `<span>${tag}</span>`).join('')}
            </div>
            <div class="project-footer">
              <span>View Roadmap</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7"></path>
              </svg>
            </div>
          </div>
        </button>
      </article>
    `
      )
      .join('');

    $$('.project-trigger', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const project = PROJECTS.find((p) => p.id === btn.dataset.projectId);
        if (project) openModal(project, btn);
      });
    });
  }

  function openModal(project, triggerEl) {
    lastFocusedEl = triggerEl || document.activeElement;

    $('#modal-meta').textContent = `${project.index} / ${project.status} · ${project.badge}`;
    $('#modal-title').textContent = project.title;
    $('#modal-summary').textContent = project.summary;

    const art = $('#modal-art');
    art.className = `modal-art project-art--${project.theme}`;
    art.innerHTML = `
      <span class="project-art-icon">${project.icon}</span>
      <span class="project-art-badge">${project.badge}</span>
    `;

    $('#modal-highlights').innerHTML = project.highlights
      .map((item) => `<li>${item}</li>`)
      .join('');
    $('#modal-tags').innerHTML = project.tags.map((tag) => `<li>${tag}</li>`).join('');
    $('#modal-repo').setAttribute('href', project.repoUrl);

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      if (modalClose) modalClose.focus();
    });
  }

  function closeModal() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }, 220);
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalDismiss) modalDismiss.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderProjects(filter);
    });
  });

  renderProjects('all');
})();

/* --------------------------------------------------------------------------
   Copy Buttons (Email & Phone)
   -------------------------------------------------------------------------- */

(function initCopyButtons() {
  $$('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy || '';
      const label = btn.dataset.label || 'Value';
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copied';
        showToast(`${label} copied to clipboard`);
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 2000);
      } catch (e) {
        showToast(`${label}: ${value}`);
      }
    });
  });
})();

/* --------------------------------------------------------------------------
   Contact Form (Client-side validation + mailto link to real email)
   -------------------------------------------------------------------------- */

(function initContactForm() {
  const form = $('#contact-form');
  const status = $('#form-status');
  if (!form || !status) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(fieldId, message) {
    const input = $(`#${fieldId}`);
    const err = $(`#error-${fieldId}`);
    if (input) input.closest('.form-row').classList.toggle('has-error', Boolean(message));
    if (err) err.textContent = message;
  }

  ['name', 'email', 'message'].forEach((id) => {
    const input = $(`#${id}`);
    if (input) input.addEventListener('input', () => setError(id, ''));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();

    let valid = true;

    if (name.length < 2) {
      setError('name', 'Please enter your name.');
      valid = false;
    } else {
      setError('name', '');
    }

    if (!emailPattern.test(email)) {
      setError('email', 'Please enter a valid email address.');
      valid = false;
    } else {
      setError('email', '');
    }

    if (message.length < 10) {
      setError('message', 'Please write at least a short message (10+ characters).');
      valid = false;
    } else {
      setError('message', '');
    }

    if (!valid) {
      status.hidden = true;
      return;
    }

    const recipient = ($('#email-text')?.textContent || 'shreejansapkota.2064@gmail.com').trim();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    const mailtoHref = `mailto:${recipient}?subject=${subject}&body=${body}`;

    status.hidden = false;
    status.innerHTML = '';

    const text = document.createTextNode(`Thanks, ${name}! Click here to `);
    const link = document.createElement('a');
    link.href = mailtoHref;
    link.textContent = 'open this message in your email app';
    const tail = document.createTextNode(` (addressed to ${recipient}).`);
    status.append(text, link, tail);

    form.reset();
    showToast('Email draft ready to send');
  });
})();

/* --------------------------------------------------------------------------
   Scroll Reveal & Active Nav Highlighting
   -------------------------------------------------------------------------- */

(function initScrollEffects() {
  const reveals = $$('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => revealObserver.observe(el));

    const navLinks = $$('.nav-link');
    const sections = navLinks
      .map((link) => $(link.getAttribute('href')))
      .filter(Boolean);

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
