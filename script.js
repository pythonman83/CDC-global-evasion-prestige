/* Suppression des erreurs parasites causées par les extensions navigateur */
window.addEventListener('error', function (e) {
  if (e.message && e.message.includes('message channel closed')) {
    e.preventDefault();
  }
}, true);


/* ============================================================
   CAHIER DES CHARGES — ÉVASION PRESTIGE
   Script principal · MODE 83 Draguignan
   ============================================================
   Ce fichier gère :
   - Le loader de page
   - La barre de progression de lecture
   - La navigation avec effet scroll
   - Le bouton retour en haut avec effets sonores
   - Les animations d'entrée (Intersection Observer)
   - Les compteurs animés
   - La table des matières latérale
   ============================================================ */

'use strict';

/* ============================================================
   1. CHARGEUR DE PAGE (LOADER)
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {

  // Référence au loader
  var loader = document.getElementById('page-loader');

  // Masquer le loader après chargement complet
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (loader) {
        loader.classList.add('loaded');
      }
    }, 250); // délai pour permettre l'animation de sortie
  });

  // Sécurité : masquer le loader après 4 secondes max
  setTimeout(function () {
    if (loader && !loader.classList.contains('loaded')) {
      loader.classList.add('loaded');
    }
  }, 200);


  /* ============================================================
     2. BARRE DE PROGRESSION DE LECTURE
     ============================================================ */
  var progressBar = document.getElementById('reading-progress');

  function updateReadingProgress() {
    if (!progressBar) return;
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }


  /* ============================================================
     3. NAVIGATION — EFFET AU SCROLL
     ============================================================ */
  var navbar = document.querySelector('.navbar-premium');

  function updateNavbar() {
    if (!navbar) return;
    var scrollY = window.scrollY || window.pageYOffset;
    if (scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }


  /* ============================================================
     4. BOUTON RETOUR EN HAUT — AVEC EFFETS SONORES
     ============================================================ */
  var btnTop = document.getElementById('btn-top');
  var isScrollingToTop = false;

  // --- Génération des sons avec Web Audio API ---
  // Son 1 : « swoosh » de départ (clic)
  // Son 2 : « ding » d'arrivée (haut atteint)
  var audioCtx = null;

  /**
   * Initialise le contexte audio (requis après interaction utilisateur)
   */
  function initAudioContext() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        // Web Audio non supporté — on continue sans son
        audioCtx = null;
      }
    }
  }

  /**
   * Son 1 — Swoosh élégant (déclenché au clic)
   * Fréquence descendante rapide avec enveloppe douce
   */
  function playSwooshSound() {
    if (!audioCtx) return;
    try {
      // Oscillateur pour le swoosh
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      // Silencieux en cas d'erreur
    }
  }

  /**
   * Son 2 — Ding cristallin (déclenché UNIQUEMENT à l'arrivée en haut)
   * Double tonalité harmonique douce
   */
  function playArrivalDing() {
    if (!audioCtx) return;
    try {
      var now = audioCtx.currentTime;

      // Note fondamentale
      var osc1 = audioCtx.createOscillator();
      var gain1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1047, now); // Do5
      gain1.gain.setValueAtTime(0.1, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.7);

      // Harmonique (quinte)
      var osc2 = audioCtx.createOscillator();
      var gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1568, now); // Sol5
      gain2.gain.setValueAtTime(0.06, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start(now + 0.05);
      osc2.stop(now + 0.6);
    } catch (e) {
      // Silencieux en cas d'erreur
    }
  }

  /**
   * Affichage/masquage du bouton selon le scroll
   */
  function updateBtnTop() {
    if (!btnTop) return;
    var scrollY = window.scrollY || window.pageYOffset;
    if (scrollY > 400) {
      btnTop.classList.add('visible');
    } else {
      btnTop.classList.remove('visible');
    }
  }

  /**
   * Détecter l'arrivée en haut de page
   */
  function checkArrivalAtTop() {
    var scrollY = window.scrollY || window.pageYOffset;
    if (isScrollingToTop && scrollY <= 5) {
      isScrollingToTop = false;
      // Jouer le son d'arrivée UNIQUEMENT ici
      playArrivalDing();
      // Animation de célébration
      if (btnTop) {
        btnTop.classList.add('ascending');
        setTimeout(function () {
          btnTop.classList.remove('ascending');
        }, 600);
      }
    }
  }

  /**
   * Action du bouton retour en haut
   */
  if (btnTop) {
    btnTop.addEventListener('click', function () {
      // Initialiser l'audio au premier clic (politique navigateur)
      initAudioContext();

      // Jouer le son de départ
      playSwooshSound();

      // Marquer qu'on est en train de remonter
      isScrollingToTop = true;

      // Scroll fluide vers le haut
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }


  /* ============================================================
     5. ANIMATIONS D'ENTRÉE — INTERSECTION OBSERVER
     ============================================================ */
  var revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback : tout afficher
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }


  /* ============================================================
     6. COMPTEURS ANIMÉS
     ============================================================ */
  var counters = document.querySelectorAll('[data-count]');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 2000;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);

      // Easing : ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * target);

      el.textContent = current.toLocaleString('fr-FR') + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('fr-FR') + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counters.length > 0) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) {
      counterObserver.observe(el);
    });
  }


  /* ============================================================
     7. TABLE DES MATIÈRES LATÉRALE (Navigation par points)
     ============================================================ */
  var tocSidebar = document.querySelector('.toc-sidebar');
  var tocDots = document.querySelectorAll('.toc-dot');
  var sections = document.querySelectorAll('.section-premium[id]');

  function updateTOC() {
    if (!tocSidebar || sections.length === 0) return;

    var scrollY = window.scrollY || window.pageYOffset;

    // Afficher/masquer la sidebar
    if (scrollY > 600) {
      tocSidebar.classList.add('active');
    } else {
      tocSidebar.classList.remove('active');
    }

    // Mettre à jour le point actif
    var currentSection = '';
    sections.forEach(function (section) {
      var sectionTop = section.offsetTop - 200;
      if (scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    tocDots.forEach(function (dot) {
      dot.classList.remove('active');
      if (dot.getAttribute('data-section') === currentSection) {
        dot.classList.add('active');
      }
    });
  }

  // Clic sur un point de la TOC
  tocDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var targetId = this.getAttribute('data-section');
      var targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ============================================================
     8. FERMETURE DU MENU MOBILE AU CLIC
     ============================================================ */
  var navLinks = document.querySelectorAll('.nav-link-premium');
  var navCollapse = document.querySelector('.navbar-collapse');

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navCollapse && navCollapse.classList.contains('show')) {
        var bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
        if (bsCollapse) bsCollapse.hide();
      }
    });
  });


  /* ============================================================
     9. BARRES DE PROGRESSION ANIMÉES
     ============================================================ */
  var progressBars = document.querySelectorAll('.progress-bar-gold[data-width]');

  if ('IntersectionObserver' in window && progressBars.length > 0) {
    var progressObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var targetWidth = entry.target.getAttribute('data-width');
          entry.target.style.width = targetWidth;
          progressObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    progressBars.forEach(function (bar) {
      bar.style.width = '0%';
      progressObserver.observe(bar);
    });
  }


  /* ============================================================
     10. ÉCOUTEUR PRINCIPAL DE SCROLL (OPTIMISÉ)
     ============================================================ */
  var ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(function () {
        updateReadingProgress();
        updateNavbar();
        updateBtnTop();
        checkArrivalAtTop();
        updateTOC();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Appel initial
  updateReadingProgress();
  updateNavbar();
  updateBtnTop();
  updateTOC();


  /* ============================================================
     11. SMOOTH SCROLL POUR LES ANCRES
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          var offset = 80; // hauteur navbar
          var top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      }
    });
  });

}); // Fin DOMContentLoaded
