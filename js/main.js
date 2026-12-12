document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initRevealAnimations();
  initSmoothScroll();
  initPortfolioFilter();
  initBackToTop();
  initFormValidation();
  initHeroVideo();
  initPartnersMarquee();
});

function initPartnersMarquee() {
  const section = document.querySelector('.partners');
  const track = section?.querySelector('.partners-track');
  const group = track?.querySelector('.partners-group');
  const toggle = section?.querySelector('.partners-toggle');
  if (!section || !track || !group || !toggle || !window.gsap) return;

  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    // Two equal groups make the halfway point identical to the starting frame.
    const duplicate = group.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    duplicate.removeAttribute('aria-label');
    duplicate.querySelectorAll('img').forEach(img => img.alt = '');
    track.append(duplicate);
    section.classList.add('is-animated');
    toggle.hidden = false;

    let userPaused = false;
    let inView = false;
    const compact = window.matchMedia('(max-width: 576px)');
    const loop = gsap.to(track, {
      xPercent: -50,
      duration: 1,
      ease: 'none',
      repeat: -1,
      paused: true
    });

    function updatePlayback() {
      loop.paused(userPaused || !inView || document.hidden);
    }

    function togglePlayback() {
      userPaused = !userPaused;
      section.dataset.paused = String(userPaused);
      toggle.setAttribute('aria-label', userPaused ? 'Retomar animação dos parceiros' : 'Pausar animação dos parceiros');
      toggle.querySelector('span').textContent = userPaused ? 'Continuar' : 'Pausar';
      updatePlayback();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    });
    visibility.observe(section);

    // ResizeObserver supplies the layout result, without forcing a new reflow.
    // The track contains two equal groups; keep their speed in pixels/second.
    const resize = new ResizeObserver(([entry]) => {
      const speed = compact.matches ? 40 : 48;
      loop.duration(entry.contentRect.width / 2 / speed);
    });
    resize.observe(track);
    toggle.addEventListener('click', togglePlayback);
    document.addEventListener('visibilitychange', updatePlayback);

    return () => {
      visibility.disconnect();
      resize.disconnect();
      toggle.removeEventListener('click', togglePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
      duplicate.remove();
      section.classList.remove('is-animated');
      delete section.dataset.paused;
      toggle.hidden = true;
      toggle.setAttribute('aria-label', 'Pausar animação dos parceiros');
      toggle.querySelector('span').textContent = 'Pausar';
    };
  });
}

function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 100);
  }, { passive: true });
}

function initMobileMenu() {
  const toggle = document.querySelector('.mobile-toggle');
  const menu = document.querySelector('.nav-menu');
  const links = document.querySelectorAll('.nav-link');
  
  if (!toggle || !menu) return;
  
  function setOpen(open) {
    toggle.classList.toggle('active', open);
    menu.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('active')));

  links.forEach(link => link.addEventListener('click', () => setOpen(false)));

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('active')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initRevealAnimations() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  
  if (!reveals.length) return;
  
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  reveals.forEach(el => observer.observe(el));
  
  const animatedElements = document.querySelectorAll('.animate-fade-in-up, .animate-fade-in-left, .animate-fade-in-right, .animate-scale-in');
  
  animatedElements.forEach(el => {
    observer.observe(el);
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);

      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
        history.replaceState(null, '', id);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });
}

function initPortfolioFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  
  if (!filterBtns.length || !portfolioItems.length) return;
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      
      portfolioItems.forEach(item => {
        const category = item.dataset.category;
        
        if (filter === 'all' || category === filter) {
          item.style.display = 'block';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 10);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

function initBackToTop() {
  const backToTop = document.querySelector('.footer-back-to-top');
  
  if (!backToTop) return;
  
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });
  
  backToTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

function initFormValidation() {
  const form = document.querySelector('.contact-form');
  
  if (!form) return;
  
  const inputs = form.querySelectorAll('.form-input, .form-textarea');
  
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      validateField(input);
    });
    
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        validateField(input);
      }
    });
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isValid = true;
    
    inputs.forEach(input => {
      if (!validateField(input)) {
        isValid = false;
      }
    });
    
    if (isValid) {
      const v = id => form.elements[id].value.trim();
      const texto = encodeURIComponent(
        `Olá, gostaria de solicitar um orçamento.\n\n*Nome:* ${v('name')}\n*Email:* ${v('email')}\n*Telefone:* ${v('phone')}\n*Serviço:* ${v('service')}\n*Mensagem:* ${v('message')}`
      );
      window.open(`https://wa.me/5582996324195?text=${texto}`, '_blank', 'noopener');
      showSuccessMessage(form);
      form.reset();
    }
  });
}

function validateField(input) {
  const value = input.value.trim();
  let isValid = true;
  
  if (input.hasAttribute('required') && !value) {
    isValid = false;
  }
  
  if (input.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    isValid = emailRegex.test(value);
  }
  
  if (input.type === 'tel' && value) {
    const phoneRegex = /^[\d\s\-\(\)]+$/;
    isValid = phoneRegex.test(value);
  }
  
  if (isValid) {
    input.classList.remove('error');
    input.removeAttribute('aria-invalid');
    input.style.borderColor = '';
  } else {
    input.classList.add('error');
    input.setAttribute('aria-invalid', 'true');
    input.style.borderColor = '#FF3B30';
  }
  
  return isValid;
}

function showSuccessMessage(form) {
  const existingMessage = form.querySelector('.success-message');
  if (existingMessage) existingMessage.remove();
  
  const message = document.createElement('div');
  message.className = 'success-message';
  message.setAttribute('role', 'status');
  message.innerHTML = `
    <div style="
      background: linear-gradient(135deg, #00C853, #00E676);
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      text-align: center;
      font-weight: 600;
      animation: fadeInUp 0.5s ease-out;
    ">
      ✓ Mensagem enviada com sucesso! Entraremos em contato em breve.
    </div>
  `;
  
  form.insertBefore(message, form.firstChild);
  
  setTimeout(() => {
    message.style.animation = 'fadeInDown 0.5s ease-out reverse';
    setTimeout(() => message.remove(), 500);
  }, 5000);
}

const style = document.createElement('style');
style.textContent = `
  .form-input.error, .form-textarea.error {
    animation: shake 0.5s ease-in-out;
  }
  
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-5px); }
    40%, 80% { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);

// O vídeo e seu pôster já estão no HTML: a primeira imagem nunca é substituída.
// Só buscamos o vídeo quando ele está visível e o visitante permite movimento.
function initHeroVideo() {
  const video = document.getElementById('hero-media');
  if (!video || !video.dataset.video) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let inView = false;
  let loading = false;
  let objectUrl;

  const shouldPlay = () => inView && !document.hidden && !reducedMotion.matches && !connection?.saveData;

  async function updatePlayback() {
    if (!shouldPlay()) {
      video.pause();
      return;
    }
    if (loading) return;

    if (!video.getAttribute('src')) {
      loading = true;
      try {
        // A hospedagem atual responde 200 a pedidos Range. O blob mantém
        // a reprodução no Safari/iOS sem disputar prioridade com o pôster.
        const response = await fetch(video.dataset.video, { priority: 'low' });
        if (!response.ok) throw new Error(response.status);
        objectUrl = URL.createObjectURL(await response.blob());
        video.src = objectUrl;
      } catch {
        video.src = video.dataset.video;
      } finally {
        loading = false;
      }
    }

    if (shouldPlay()) {
      video.muted = true;
      // Quando o navegador bloqueia autoplay, o pôster permanece visível.
      video.play().catch(() => {});
    }
  }

  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  });
  const start = () => visibility.observe(video);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });

  reducedMotion.addEventListener('change', updatePlayback);
  connection?.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  window.addEventListener('pageshow', updatePlayback);
  window.addEventListener('pagehide', event => {
    video.pause();
    if (!event.persisted && objectUrl) URL.revokeObjectURL(objectUrl);
  });
}
