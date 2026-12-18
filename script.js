const body = document.body;
const menuToggle = document.getElementById('menuToggle');
const primaryNav = document.getElementById('primaryNav');
const navLinks = document.querySelectorAll('.nav-links a');
const themeToggle = document.getElementById('themeToggle');
const themeLabel = themeToggle.querySelector('.theme-label');
const breadcrumb = document.getElementById('breadcrumb');
const scrollTopBtn = document.getElementById('scrollTopBtn');
const counterElements = document.querySelectorAll('.counter-value');
const sectionElements = document.querySelectorAll('main section');
const contactForm = document.getElementById('contactForm');
const contactFeedback = document.getElementById('contactFeedback');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const portfolioTabs = document.querySelectorAll('.pf-tab');
const portfolioItems = document.querySelectorAll('.pf-featured, .pf-card, .pf-row');
const moreProjects = document.querySelector('.pf-more');
portfolioTabs.forEach(tab => tab.addEventListener('click', () => {
  portfolioTabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
  const filter = tab.dataset.filter;
  portfolioItems.forEach(item => {
    item.hidden = !(filter === 'all' || item.dataset.category === filter);
  });

  if (moreProjects) {
    moreProjects.open = filter !== 'all' && [...moreProjects.querySelectorAll('.pf-row')].some(item => !item.hidden);
  }
}));

function setTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeLabel.textContent = isDark ? 'Light' : 'Dark';
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '☀' : '☾';

  try {
    localStorage.setItem('siteTheme', isDark ? 'dark' : 'light');
  } catch {
    // The theme still works for this page view when storage is unavailable.
  }
}

function initializeTheme() {
  let savedTheme = document.documentElement.dataset.theme || 'light';
  try {
    savedTheme = localStorage.getItem('siteTheme') === 'dark' ? 'dark' : 'light';
  } catch {
    savedTheme = 'light';
  }
  setTheme(savedTheme);
}

function toggleMenu() {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!expanded);
}

function setMenuOpen(isOpen) {
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  primaryNav.classList.toggle('open', isOpen);
  body.classList.toggle('nav-menu-open', isOpen);
}

function updateActiveLink() {
  const fromTop = window.scrollY + 120;
  sectionElements.forEach(section => {
    const id = section.getAttribute('id');
    if (!id) return;
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (!link) return;
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    if (fromTop >= sectionTop && fromTop < sectionTop + sectionHeight) {
      navLinks.forEach(item => item.classList.remove('active'));
      link.classList.add('active');
      breadcrumb.textContent = `Home / ${link.textContent}`;
    }
  });
}

function handleScrollTop() {
  if (window.scrollY > 400) {
    scrollTopBtn.style.display = 'grid';
  } else {
    scrollTopBtn.style.display = 'none';
  }
}

function animateCounters(entries, observer) {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const counter = entry.target;
    const target = +counter.dataset.target;
    let count = 0;
    const step = Math.max(1, Math.floor(target / 80));
    const interval = setInterval(() => {
      count += step;
      counter.textContent = count > target ? target : count;
      if (count >= target) {
        clearInterval(interval);
        counter.textContent = target;
      }
    }, 16);
    observer.unobserve(counter);
  });
}

function validateForm(form) {
  const formData = new FormData(form);
  const values = Object.fromEntries(formData.entries());
  for (const [name, value] of Object.entries(values)) {
    if (!value.trim()) {
      return { valid: false, message: 'Please fill out all fields before sending.' };
    }
  }
  const email = values.email || '';
  if (!/^[\w.+\-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const feedbackTarget = contactFeedback;
  const result = validateForm(form);
  if (!result.valid) {
    feedbackTarget.textContent = result.message;
    feedbackTarget.style.color = '#d64545';
    return;
  }

  feedbackTarget.textContent = 'Sending your message...';
  feedbackTarget.style.color = 'var(--text)';

  const formData = new FormData(form);
  fetch(form.action, {
    method: form.method,
    body: formData,
    headers: {
      Accept: 'application/json',
    },
  })
    .then(response => {
      if (!response.ok) {
        return response.json().then(data => {
          throw new Error(data.error || 'Unable to send message at this time.');
        });
      }
      return response.json();
    })
    .then(() => {
      feedbackTarget.textContent = 'Thanks! Your message is on its way.';
      feedbackTarget.style.color = '#159e6f';
      form.reset();
    })
    .catch(error => {
      feedbackTarget.textContent = error.message || 'Unable to send message at this time.';
      feedbackTarget.style.color = '#d64545';
    });
}

menuToggle.addEventListener('click', toggleMenu);
navLinks.forEach(link => link.addEventListener('click', () => setMenuOpen(false)));

themeToggle.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

document.addEventListener('scroll', () => {
  updateActiveLink();
  handleScrollTop();
});

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
});

contactForm.addEventListener('submit', handleFormSubmit);

const observerCounters = new IntersectionObserver(animateCounters, { threshold: 0.5 });
counterElements.forEach(counter => observerCounters.observe(counter));

const aboutSkills = document.querySelector('.about-skills');
if (aboutSkills) {
  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    aboutSkills.classList.add('is-visible');
  } else {
    const aboutSkillsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.25 });

    aboutSkillsObserver.observe(aboutSkills);
  }
}

const revealElements = [...document.querySelectorAll('.reveal')];
const staggerGroups = [
  '.hero-panel > .reveal',
  '.hero-tags > .reveal',
  '.hero-cards > .reveal',
  '.skills-panel > .reveal',
  '.portfolio-section > .section-header.reveal',
  '.language-track-group > .reveal',
  '.timeline-section .timeline-role, .timeline-section .timeline-period, .timeline-section .timeline-detail, .timeline-section .timeline-skills',
];

staggerGroups.forEach(selector => {
  document.querySelectorAll(selector).forEach((element, index) => {
    element.style.setProperty('--delay', `${index * 100}ms`);
  });
});

if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
  revealElements.forEach(element => element.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const delay = parseFloat(element.style.getPropertyValue('--delay')) || 0;
      element.style.willChange = 'opacity, transform';
      element.classList.add('is-visible');
      revealObserver.unobserve(element);

      const clearWillChange = event => {
        if (event && (event.target !== element || event.propertyName !== 'opacity')) return;
        element.style.removeProperty('will-change');
        element.removeEventListener('transitionend', clearWillChange);
        window.clearTimeout(cleanupTimer);
      };

      const cleanupTimer = window.setTimeout(clearWillChange, 800 + delay);
      element.addEventListener('transitionend', clearWillChange);
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px',
  });

  revealElements.forEach(element => {
    const bounds = element.getBoundingClientRect();
    const alreadyInView = bounds.bottom > 0 && bounds.top < window.innerHeight;
    if (alreadyInView) {
      element.classList.add('is-visible');
      element.style.setProperty('--delay', '0ms');
    } else {
      revealObserver.observe(element);
    }
  });
}

document.documentElement.classList.add('js-enabled');

function initialize() {
  initializeTheme();
  updateActiveLink();
  renderCertManager();
}

initialize();
