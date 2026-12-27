(() => {
  "use strict";
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  const menu = document.getElementById("site-menu");
  const toggle = document.querySelector(".menu-toggle");
  const setMenu = (open) => {
    if (!menu || !toggle) return;
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕ Close" : "☰ Menu";
  };
  if (menu && toggle) {
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false); toggle.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
    });
  }
  const form = document.getElementById("quoteForm");
  if (!form) return;
  const get = id => document.getElementById(id);
  const service = get("service");
  const phone = get("phone");
  const planBox = get("plan-selected");
  const planLabel = get("plan-label");
  let selectedPlan = "";
  const auditFields = document.querySelector(".extra");
  function syncAuditFields() {
    if (auditFields && service.value === "Free website audit") auditFields.open = true;
  }
  const plans = {
    "Starter website": "Business website",
    "Business / Clinic website": "Hospital / clinic website",
    "Advanced website": "Advanced / custom website"
  };
  function setPlan(plan) {
    selectedPlan = Object.prototype.hasOwnProperty.call(plans, plan) ? plan : "";
    planBox.hidden = !selectedPlan;
    planLabel.textContent = selectedPlan ? "Selected package: " + selectedPlan : "";
    if (selectedPlan) service.value = plans[selectedPlan];
  }
  document.querySelectorAll("[data-plan]").forEach(link => link.addEventListener("click", () => setPlan(link.dataset.plan)));
  get("clear-plan").addEventListener("click", () => setPlan(""));
  service.addEventListener("change", () => {
    if (selectedPlan && service.value !== plans[selectedPlan]) setPlan("");
    syncAuditFields();
  });
  function chooseService(value) {
    if (Array.from(service.options).some(opt => opt.value === value)) {
      setPlan(""); service.value = value; syncAuditFields();
    }
  }
  document.querySelectorAll("[data-service]").forEach(link => link.addEventListener("click", () => { chooseService(link.dataset.service); if (link.dataset.urgent === "true") { if (auditFields) auditFields.open = true; get("timeline").value = "Within 1 week"; } }));
  const requestedService = new URLSearchParams(window.location.search).get("service");
  if (requestedService) chooseService(requestedService);
  function validatePhone() {
    const value = phone.value.trim();
    const digits = value.replace(/\D/g, "");
    const valid = /^\+?[\d\s().-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    phone.setCustomValidity(!value || valid ? "" : "Enter a valid phone number with 10 to 15 digits.");
  }
  phone.addEventListener("input", validatePhone);
  phone.addEventListener("blur", validatePhone);
  form.addEventListener("submit", event => {
    event.preventDefault();
    validatePhone();
    if (!form.reportValidity()) return;
    const value = id => get(id).value.trim() || "Not provided";
    const msg = [
      "Hi Nithya Website Creator, I would like to discuss a website project.",
      "", "Name: " + value("name"), "Business: " + value("company"),
      "Phone: " + value("phone"), "Service: " + value("service"),
      "Package: " + (selectedPlan || "Not selected"), "Budget: " + value("budget"),
      "Timeline: " + value("timeline"), "Existing website: " + value("website"),
      "Requirements: " + value("details")
    ].join("\n");
    const target = "https://wa.me/919626268609?text=" + encodeURIComponent(msg);
    window.open(target, "_blank", "noopener");
  });
})();
