const header = document.querySelector(".site-header");
const nav = document.querySelector(".site-nav");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const revealElements = [...document.querySelectorAll(".reveal")];
const counters = [...document.querySelectorAll(".counter")];
const form = document.querySelector(".contact-form");
const statusNode = document.querySelector(".form-status");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const setHeaderState = () => {
  header.classList.toggle("scrolled", window.scrollY > 24);
};

const closeNav = () => {
  nav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
};

if (navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => closeNav());
});

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const id = entry.target.getAttribute("id");
      if (entry.isIntersecting && id) {
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("active", isActive);
        });
      }
    });
  },
  {
    threshold: 0.35,
    rootMargin: "-10% 0px -35% 0px"
  }
);

[...document.querySelectorAll("main section[id]")].forEach((section) => {
  sectionObserver.observe(section);
});

if (prefersReducedMotion) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  revealElements.forEach((element) => {
    const delay = Number(element.dataset.delay || 0);
    element.style.setProperty("--delay", `${delay}ms`);
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -10% 0px"
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

const animateCounter = (node) => {
  const target = Number(node.dataset.target || 0);
  const duration = 1400;
  const startTime = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = Math.round(target * eased).toLocaleString("pl-PL");

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

if (!prefersReducedMotion && counters.length) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.7 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
} else {
  counters.forEach((counter) => {
    counter.textContent = Number(counter.dataset.target || 0).toLocaleString("pl-PL");
  });
}

if (!prefersReducedMotion) {
  const hero = document.querySelector(".hero");
  const glows = [...document.querySelectorAll(".hero-glow")];

  window.addEventListener(
    "scroll",
    () => {
      if (!hero) {
        return;
      }

      const offset = Math.min(window.scrollY * 0.12, 36);
      glows.forEach((glow, index) => {
        const direction = index % 2 === 0 ? 1 : -1;
        glow.style.transform = `translate3d(${direction * offset * 0.35}px, ${offset}px, 0) scale(${1 + offset / 500})`;
      });
    },
    { passive: true }
  );
}

const validators = {
  name: (value) => value.trim().length >= 3,
  phone: (value) => /^[+\d\s-]{9,}$/.test(value.trim()),
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  subject: (value) => value.trim().length >= 3,
  message: (value) => value.trim().length >= 20
};

const setInvalid = (field, isInvalid) => {
  field.classList.toggle("invalid", isInvalid);
};

if (form) {
  const fields = [...form.querySelectorAll("input:not([type='checkbox']), textarea")];
  const consentRow = form.querySelector(".consent-row");
  const consentField = form.querySelector("input[name='consent']");

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      const rule = validators[field.name];
      if (!rule) {
        return;
      }
      setInvalid(field, !rule(field.value));
    });
  });

  consentField.addEventListener("change", () => {
    consentRow.classList.toggle("invalid", !consentField.checked);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let hasError = false;

    fields.forEach((field) => {
      const rule = validators[field.name];
      const invalid = !rule(field.value);
      setInvalid(field, invalid);
      hasError ||= invalid;
    });

    const consentInvalid = !consentField.checked;
    consentRow.classList.toggle("invalid", consentInvalid);
    hasError ||= consentInvalid;

    if (hasError) {
      statusNode.textContent = "Uzupelnij poprawnie wszystkie wymagane pola, aby wyslac wiadomosc.";
      statusNode.className = "form-status error";
      return;
    }

    statusNode.textContent =
      "Dziekujemy. Formularz w wersji demo zostal przyjety lokalnie. Na etapie produkcyjnym nalezy podpiac wysylke wiadomosci.";
    statusNode.className = "form-status success";
    form.reset();
    consentRow.classList.remove("invalid");
    fields.forEach((field) => field.classList.remove("invalid"));
  });
}
