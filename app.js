const products = [
  {
    name: "BizCafe",
    categories: ["management"],
    level: "Introductory",
    courses: "Introduction to Business, Small Business Management",
    summary: "Students run a neighborhood coffee shop through multi-week cycles of staffing, pricing, and operations decisions."
  },
  {
    name: "Entrepreneur",
    categories: ["management"],
    level: "Introductory",
    courses: "Entrepreneurship, Retail Management",
    summary: "Learners launch and grow a retail venture across three business years, balancing growth, cash flow, and customer demand."
  },
  {
    name: "HRManagement",
    categories: ["management"],
    level: "Intermediate",
    courses: "Human Resource Management",
    summary: "Teams manage talent strategy, compensation, development, and workforce planning to improve organizational performance."
  },
  {
    name: "Airline",
    categories: ["management", "strategy"],
    level: "Intermediate",
    courses: "Business Strategy, Strategic Management",
    summary: "Competing teams run airlines and make network, pricing, fleet, and service decisions in a dynamic market."
  },
  {
    name: "StratSimManagement",
    categories: ["management", "strategy"],
    level: "Advanced",
    courses: "Business Strategy, Strategic Management",
    summary: "Students lead a struggling company and align cross-functional choices to restore growth and profitability."
  },
  {
    name: "NewShoes",
    categories: ["marketing"],
    level: "Introductory",
    courses: "Marketing Principles, Introduction to Marketing",
    summary: "Students operate a branded footwear company while learning segmentation, pricing, promotion, and channel decisions."
  },
  {
    name: "MarketShare",
    categories: ["marketing"],
    level: "Intermediate",
    courses: "Marketing Principles, Introduction to Marketing",
    summary: "Learners build strategy for a breakfast food company and evaluate outcomes across market share, profit, and brand health."
  },
  {
    name: "PharmaSim",
    categories: ["marketing"],
    level: "Advanced",
    courses: "Marketing Management, Brand Management",
    summary: "Teams market pharmaceuticals to physicians, balancing product positioning, outreach, and sales force investment."
  },
  {
    name: "CountryManager",
    categories: ["marketing", "strategy"],
    level: "Advanced",
    courses: "International Marketing, International Business",
    summary: "Students execute market entry and growth strategy for Allround in a new international geography."
  },
  {
    name: "StratSimMarketing",
    categories: ["marketing", "strategy"],
    level: "Advanced",
    courses: "Marketing Strategy, Marketing Management",
    summary: "Participants lead a B2B office equipment business and integrate innovation, pricing, channel, and branding choices."
  },
  {
    name: "Corporation",
    categories: ["strategy"],
    level: "Intermediate",
    courses: "Global Strategy, Business Strategy",
    summary: "Students manage an international auto manufacturer and evaluate competitive pressure across global markets."
  },
  {
    name: "The Green Business Lab",
    categories: ["sustainability", "strategy"],
    level: "Intermediate to Advanced",
    courses: "Sustainability, ESG, Strategy",
    summary: "Teams run a company while balancing profit, environmental goals, social impact, and stakeholder expectations."
  }
];

const categoryLabels = {
  management: "Management",
  marketing: "Marketing",
  strategy: "Strategy",
  sustainability: "Sustainability"
};

const trackingKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "msclkid"
];

const productGrid = document.querySelector("#product-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const demoForm = document.querySelector("#demo-form");
const formSuccess = document.querySelector("#form-success");
const formError = document.querySelector("#form-error");
const submitButton = demoForm ? demoForm.querySelector("button[type='submit']") : null;
let revealObserver = null;

function renderProducts(filter) {
  if (!productGrid) {
    return;
  }

  const visibleProducts =
    filter === "all"
      ? products
      : products.filter((product) => product.categories.includes(filter));

  productGrid.innerHTML = visibleProducts
    .map((product) => {
      const badges = product.categories
        .map((category) => `<span class="badge">${categoryLabels[category]}</span>`)
        .join("");

      return `
        <article class="product-card" data-reveal>
          <header class="product-head">
            <h3 class="product-title">${product.name}</h3>
            <span class="level">${product.level}</span>
          </header>
          <div class="product-meta">${badges}</div>
          <p><strong>Course fit:</strong> ${product.courses}</p>
          <p>${product.summary}</p>
        </article>
      `;
    })
    .join("");

  observeReveals();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";

    filterButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    renderProducts(filter);
  });
});

function getRevealObserver() {
  if (revealObserver || !("IntersectionObserver" in window)) {
    return revealObserver;
  }

  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  return revealObserver;
}

function observeReveals() {
  const revealNodes = document.querySelectorAll("[data-reveal]");
  const observer = getRevealObserver();

  revealNodes.forEach((node) => {
    if (node.dataset.observed === "1") {
      return;
    }

    node.dataset.observed = "1";
    if (observer) {
      observer.observe(node);
      return;
    }

    node.classList.add("is-visible");
  });
}

function getStoredValue(key) {
  try {
    return sessionStorage.getItem(`lead_${key}`) || "";
  } catch (error) {
    return "";
  }
}

function setStoredValue(key, value) {
  try {
    sessionStorage.setItem(`lead_${key}`, value);
  } catch (error) {
    return;
  }
}

function collectAttribution() {
  const params = new URLSearchParams(window.location.search);
  const attribution = {};

  trackingKeys.forEach((key) => {
    const urlValue = params.get(key);
    if (urlValue) {
      attribution[key] = urlValue;
      setStoredValue(key, urlValue);
      return;
    }

    attribution[key] = getStoredValue(key);
  });

  const landingPageKey = "landing_page";
  const firstLanding = getStoredValue(landingPageKey);
  attribution.landing_page = firstLanding || window.location.href;
  if (!firstLanding) {
    setStoredValue(landingPageKey, window.location.href);
  }

  attribution.referrer = document.referrer || "";
  return attribution;
}

function hydrateAttributionFields() {
  if (!demoForm) {
    return;
  }

  const attribution = collectAttribution();
  Object.entries(attribution).forEach(([key, value]) => {
    const input = demoForm.querySelector(`input[name="${key}"]`);
    if (input) {
      input.value = value;
    }
  });
}

function toPlainObject(formData) {
  const payload = {};
  formData.forEach((value, key) => {
    payload[key] = typeof value === "string" ? value.trim() : value;
  });
  payload.page_title = document.title;
  payload.page_path = window.location.pathname;
  return payload;
}

async function submitLead(payload) {
  const response = await fetch("/api/demo-request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const responseBody = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = responseBody && responseBody.error
      ? responseBody.error
      : "We could not submit your request right now.";
    throw new Error(message);
  }

  return responseBody;
}

if (demoForm && formSuccess && formError) {
  hydrateAttributionFields();

  demoForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formSuccess.textContent = "";
    formError.textContent = "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    try {
      const formData = new FormData(demoForm);
      const payload = toPlainObject(formData);
      const result = await submitLead(payload);
      const firstName = payload.first_name || "there";
      formSuccess.textContent = result.message || `Thanks, ${firstName}. Your request was sent to the team.`;
      demoForm.reset();
      hydrateAttributionFields();
    } catch (error) {
      formError.textContent = error.message || "Submission failed. Please email support@interpretive.com.";
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Request";
      }
    }
  });
}

renderProducts("all");
observeReveals();
