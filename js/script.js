document.addEventListener("DOMContentLoaded", () => {
  // Config & State
  const titles = {
    en: "Ahmed Sakr | Senior Accountant | ERP Systems Specialist | Java & Python Learner",
    ar: "أحمد صقر | محاسب أول | أخصائي أنظمة ERP | متعلم جافا وبايثون"
  };

  const toastMessages = {
    en: "Thank you! Your message has been sent successfully.",
    ar: "شكرًا لك! تم إرسال رسالتك بنجاح."
  };

  // EmailJS Integration Configuration
  // To activate real emails:
  // 1. Sign up for a free account at https://www.emailjs.com/
  // 2. Add a new email service and get the Service ID
  // 3. Create an email template and get the Template ID (use fields: from_name, from_email, message)
  // 4. Go to Account Settings -> API Keys and get your Public Key
  // 5. Fill these three variables below:
  const EMAILJS_PUBLIC_KEY = ""; // Enter Public Key here (e.g. "user_xxxxxxxxxxxxxx")
  const EMAILJS_SERVICE_ID = ""; // Enter Service ID here (e.g. "service_xxxxxxx")
  const EMAILJS_TEMPLATE_ID = ""; // Enter Template ID here (e.g. "template_xxxxxxx")

  let currentLang = localStorage.getItem("cv-lang") || "en";
  let currentTheme = localStorage.getItem("cv-theme") || "dark";

  // Elements
  const body = document.body;
  const langToggle = document.getElementById("langToggle");
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const contactForm = document.getElementById("contactForm");
  const toastContainer = document.getElementById("toastContainer");

  // --- INITIAL SETUP ---
  // Dynamically load EmailJS SDK if configured
  if (EMAILJS_PUBLIC_KEY) {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js";
    script.onload = () => {
      if (typeof emailjs !== "undefined") {
        emailjs.init(EMAILJS_PUBLIC_KEY);
      }
    };
    document.head.appendChild(script);
  }

  // CV dropdown toggle click handling
  document.querySelectorAll(".cv-dropdown").forEach(dropdown => {
    const btn = dropdown.querySelector(".dropdown-toggle");
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdown.classList.toggle("open");
      });
    }
  });

  // Close dropdowns when clicking outside
  document.addEventListener("click", () => {
    document.querySelectorAll(".cv-dropdown").forEach(dropdown => {
      dropdown.classList.remove("open");
    });
  });

  // Apply initial theme
  if (currentTheme === "light") {
    body.classList.add("light");
    themeToggle.textContent = "☀️";
  } else {
    body.classList.remove("light");
    themeToggle.textContent = "🌙";
  }

  // Apply initial language
  applyLanguage(currentLang);

  // --- THEME SWITCHER ---
  themeToggle.addEventListener("click", () => {
    const isLight = body.classList.toggle("light");
    currentTheme = isLight ? "light" : "dark";
    localStorage.setItem("cv-theme", currentTheme);
    themeToggle.textContent = isLight ? "☀️" : "🌙";
    
    // Add subtle visual scale click effect
    themeToggle.style.transform = "scale(0.9)";
    setTimeout(() => themeToggle.style.transform = "none", 100);
  });

  // --- LANGUAGE SWITCHER ---
  langToggle.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "ar" : "en";
    localStorage.setItem("cv-lang", currentLang);
    applyLanguage(currentLang);
    
    // Add subtle visual scale click effect
    langToggle.style.transform = "scale(0.9)";
    setTimeout(() => langToggle.style.transform = "none", 100);
  });

  function applyLanguage(lang) {
    document.documentElement.lang = lang;
    body.dir = lang === "ar" ? "rtl" : "ltr";
    langToggle.textContent = lang === "en" ? "AR" : "EN";
    document.title = titles[lang];

    // Translate all elements with data attributes
    document.querySelectorAll("[data-en]").forEach(el => {
      const text = el.getAttribute(`data-${lang}`) || el.getAttribute("data-en");
      
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.placeholder = text;
      } else {
        el.textContent = text;
      }
    });

    // Toggle nav active classes or adjustments based on language direction
    if (lang === "ar") {
      body.classList.add("rtl");
    } else {
      body.classList.remove("rtl");
    }
  }

  // --- MOBILE MENU ---
  menuToggle.addEventListener("click", () => {
    menuToggle.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  // Close menu when clicking a link
  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuToggle.classList.remove("open");
      navLinks.classList.remove("open");
    });
  });

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!menuToggle.contains(e.target) && !navLinks.contains(e.target)) {
      menuToggle.classList.remove("open");
      navLinks.classList.remove("open");
    }
  });

  // --- CONTACT FORM HANDLING & TOAST ---
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById("formSubmitBtn");
      const origText = submitBtn.textContent;
      
      // Visual feedback loading state
      submitBtn.disabled = true;
      submitBtn.textContent = currentLang === "en" ? "Sending..." : "جاري الإرسال...";

      const templateParams = {
        from_name: document.getElementById("formName").value,
        from_email: document.getElementById("formEmail").value,
        message: document.getElementById("formMessage").value
      };

      if (EMAILJS_PUBLIC_KEY && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && typeof emailjs !== "undefined") {
        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
          .then(() => {
            showToast(toastMessages[currentLang]);
            contactForm.reset();
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }, (error) => {
            console.error("Failed to send message via EmailJS:", error);
            const errMsg = currentLang === "en" ? "Error sending message. Try again later." : "حدث خطأ أثناء الإرسال. حاول لاحقاً.";
            showToast(errMsg);
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          });
      } else {
        // Simulation mode fallback
        setTimeout(() => {
          showToast(toastMessages[currentLang]);
          contactForm.reset();
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }, 1200);
      }
    });
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    
    toastContainer.appendChild(toast);

    // Auto remove after animation completes (4.3s total in CSS)
    setTimeout(() => {
      toast.remove();
    }, 4500);
  }

  // --- MODERN SCROLL REVEAL OBSERVER ---
  const reveals = document.querySelectorAll(".reveal");
  
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          // Once loaded, stop observing
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12, // Trigger when 12% of the element is visible
      rootMargin: "0px 0px -50px 0px" // Trigger slightly before it hits the viewport boundary
    });

    reveals.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    function revealOnScrollFallback() {
      reveals.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < window.innerHeight - 100) {
          el.classList.add("active");
        }
      });
    }
    
    window.addEventListener("scroll", revealOnScrollFallback);
    revealOnScrollFallback(); // Initial check
  }
});
