
"use strict";

/* =========================================
   1. NAVIGATION
========================================= */

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navItems = [...document.querySelectorAll(".nav-link")];
const header = document.querySelector(".site-header");
const backToTop = document.querySelector(".back-to-top");

function closeMenu() {
  if (!menuToggle || !navLinks) return;

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");

  navLinks.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

  menuToggle.setAttribute("aria-expanded", String(!isOpen));

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Open navigation menu" : "Close navigation menu"
  );

  navLinks?.classList.toggle("open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});


/* =========================================
   2. SCROLL REVEAL ANIMATIONS
========================================= */

const sections = [...document.querySelectorAll("main section[id]")];

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((element) => {
    revealObserver.observe(element);
  });


  /* =========================================
     3. ACTIVE NAVIGATION
  ========================================= */

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navItems.forEach((link) => {
          const isCurrent =
            link.getAttribute("href") === `#${entry.target.id}`;

          link.classList.toggle("active", isCurrent);

          if (isCurrent) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-30% 0px -60% 0px" }
  );

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });

} else {
  document.querySelectorAll(".reveal").forEach((element) => {
    element.classList.add("is-visible");
  });
}


/* =========================================
   4. HEADER AND BACK TO TOP
========================================= */

function updateScrollControls() {
  const scrolled = window.scrollY > 24;

  header?.classList.toggle("scrolled", scrolled);

  backToTop?.classList.toggle(
    "visible",
    window.scrollY > 500
  );
}

window.addEventListener("scroll", updateScrollControls, {
  passive: true
});

updateScrollControls();

backToTop?.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});


/* =========================================
   5. CURRENT YEAR
========================================= */

const currentYear = document.querySelector("#current-year");

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}


/* =========================================
   6. PLACEHOLDER LINKS
========================================= */

document.querySelectorAll("[data-placeholder-link]").forEach((link) => {

  link.addEventListener("click", (event) => {
    event.preventDefault();

    const item = link.dataset.placeholderLink;

    const message =
      `${item}: add the correct URL in index.html before publishing.`;

    const status = document.querySelector("#form-status");

    if (status) {
      status.textContent = message;
      status.classList.remove("error");

      document.querySelector("#contact")?.scrollIntoView({
        behavior: "smooth"
      });

    } else {
      window.alert(message);
    }
  });

});


/* =========================================
   7. CONTACT FORM VALIDATION
========================================= */

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const fieldRules = {
  name: {
    input: document.querySelector("#name"),
    error: document.querySelector("#name-error"),

    validate: (value) =>
      value.trim().length >= 2
        ? ""
        : "Please enter your name (at least 2 characters)."
  },

  email: {
    input: document.querySelector("#email"),
    error: document.querySelector("#email-error"),

    validate: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
        ? ""
        : "Enter a valid email address."
  },

  message: {
    input: document.querySelector("#message"),
    error: document.querySelector("#message-error"),

    validate: (value) =>
      value.trim().length >= 10
        ? ""
        : "Please write a message of at least 10 characters."
  }
};


/* Validate fields on blur and input */

Object.values(fieldRules).forEach(({ input, error, validate }) => {

  if (!input || !error) return;

  input.addEventListener("blur", () => {

    const message = input.value ? validate(input.value) : "";

    error.textContent = message;

    input.setAttribute(
      "aria-invalid",
      String(Boolean(message))
    );
  });

  input.addEventListener("input", () => {

    if (input.getAttribute("aria-invalid") !== "true") return;

    const message = validate(input.value);

    error.textContent = message;

    input.setAttribute(
      "aria-invalid",
      String(Boolean(message))
    );
  });

});


/* =========================================
   8. EMAILJS CONFIGURATION
========================================= */

const EMAILJS_PUBLIC_KEY = "AGb3KYGvlv7v_MQkO";

const EMAILJS_SERVICE_ID = "service_rd4mtwc";

const EMAILJS_TEMPLATE_ID = "template_aapfc6i";


/* Initialize EmailJS */

if (typeof emailjs !== "undefined") {

  emailjs.init({
    publicKey: EMAILJS_PUBLIC_KEY
  });

} else {
  console.error("EmailJS SDK not loaded. Check index.html.");
}


/* =========================================
   9. CONTACT FORM EMAIL SUBMISSION
========================================= */

contactForm?.addEventListener("submit", async (event) => {

  event.preventDefault();

  let firstInvalidField = null;
  let isValid = true;


  /* Validate all fields */

  Object.values(fieldRules).forEach(({ input, error, validate }) => {

    if (!input || !error) {
      isValid = false;
      return;
    }

    const message = validate(input.value);

    error.textContent = message;

    input.setAttribute(
      "aria-invalid",
      String(Boolean(message))
    );

    if (message) {
      isValid = false;

      firstInvalidField ||= input;
    }

  });


  /* Stop if validation fails */

  if (!isValid) {

    if (formStatus) {
      formStatus.textContent =
        "Please correct the highlighted fields and try again.";

      formStatus.classList.add("error");
    }

    firstInvalidField?.focus();

    return;
  }


  /* Check EmailJS availability */

  if (typeof emailjs === "undefined") {

    if (formStatus) {
      formStatus.textContent =
        "Email service is unavailable. Please refresh and try again.";

      formStatus.classList.add("error");
    }

    return;
  }


  /* Get submit button */

  const submitButton = contactForm.querySelector(
    'button[type="submit"]'
  );

  const originalButtonText = submitButton?.innerHTML;


  /* Show sending status */

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
  }

  if (formStatus) {
    formStatus.textContent = "Sending your message...";
    formStatus.classList.remove("error");
  }


  /* Send email through EmailJS */

  try {

    const response = await emailjs.sendForm(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      contactForm
    );

    console.log("EmailJS success:", response);

    if (formStatus) {
      formStatus.textContent =
        "Your message has been sent successfully! Thank you for contacting me.";

      formStatus.classList.remove("error");
    }

    /* Clear form after successful submission */

    contactForm.reset();

    /* Clear validation messages */

    Object.values(fieldRules).forEach(({ input, error }) => {

      if (input) {
        input.setAttribute("aria-invalid", "false");
      }

      if (error) {
        error.textContent = "";
      }

    });


  } catch (error) {

    console.error("EmailJS sending error:", error);

    if (formStatus) {
      formStatus.textContent =
        "Unable to send your message. Please try again later.";

      formStatus.classList.add("error");
    }

  } finally {

    /* Restore button */

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonText;
    }

  }

});

