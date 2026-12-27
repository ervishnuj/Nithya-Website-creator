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
  // Keep only a broad source label for this tab, never a visitor ID or full referrer.
  const query = new URLSearchParams(window.location.search);
  const knownSources = {linkedin:"LinkedIn",whatsapp:"WhatsApp",google:"Google",instagram:"Instagram",facebook:"Facebook",referral:"Referral",portfolio:"Portfolio"};
  let source = "";
  const tagged = (query.get("utm_source") || "").trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(knownSources, tagged)) source = knownSources[tagged];
  if (!source && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.toLowerCase();
      if (/(^|\.)linkedin\.com$/.test(host)) source = "LinkedIn";
      else if (/(^|\.)google\.(com|co\.in|in)$/.test(host)) source = "Google";
      else if (/(^|\.)instagram\.com$/.test(host)) source = "Instagram";
      else if (/(^|\.)facebook\.com$/.test(host)) source = "Facebook";
      else if (/(^|\.)whatsapp\.com$/.test(host)) source = "WhatsApp";
    } catch (_) {}
  }
  try {
    if (source) sessionStorage.setItem("nithyaSource", source);
    else {
      const remembered = sessionStorage.getItem("nithyaSource");
      if (Object.values(knownSources).includes(remembered)) source = remembered;
    }
  } catch (_) {}
  if (source) document.querySelectorAll('a[href^="https://wa.me/919626268609"]').forEach(link => {
    const url = new URL(link.href);
    const message = url.searchParams.get("text") || "Hi Vishnu, I would like to discuss a website project.";
    url.searchParams.set("text", message + "\nFound you via: " + source);
    link.href = url.toString();
  });
  const get = id => document.getElementById(id);
  const planLinks = {starter:"Starter website",business:"Business / Clinic website",advanced:"Advanced website"};
  const scopeLabels = {simple:"Service information + WhatsApp enquiries",growth:"More pages, bookings or structured enquiries",advanced:"Catalogue, payments, admin or integrations",unsure:"Need advice on requirements"};
  const typeServices = {business:"Business website",clinic:"Hospital / clinic website",industrial:"Industrial website",redesign:"Redesign an existing website",custom:"Advanced / custom website"};
  const has = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  const finderType = get("finder-type"), finderNeed = get("finder-scope"), result = get("finder-result");
  function recommendation() {
    if (!finderType || !finderNeed) return null;
    const type = finderType.value, need = finderNeed.value;
    if (!has(typeServices,type) || !has(scopeLabels,need)) return null;
    const serviceName = typeServices[type], scope = need;
    if (type === "redesign") return {serviceName,plan:"",price:"Custom redesign quote",why:"We review your existing website before estimating cost and timeline.",scope};
    if (type === "custom" || type === "industrial" || need === "advanced") return {serviceName,plan:"advanced",price:"Advanced · Custom quote",why:"Technical requirements, integrations and content need a tailored scope.",scope};
    if (need === "unsure") return {serviceName,plan:"",price:"Free introductory discussion",why:"Share your business goal. We can suggest a scope and a clear written quote.",scope};
    if (type === "clinic" || need === "growth") return {serviceName,plan:"business",price:"Business / Clinic · ₹14,999",why:"Up to 8 standard pages, structured enquiries and 2 revisions. Typical 7–14 working days after content is ready.",scope};
    return {serviceName,plan:"starter",price:"Starter · ₹6,999",why:"Up to 5 standard pages, mobile-ready layout and 1 revision. Typical 5–7 working days after content is ready.",scope};
  }
  if (finderType && finderNeed && result) {
    const cta = get("finder-cta");
    const updateFinder = () => {
      const rec = recommendation();
      result.hidden = !rec;
      if (rec) {
        get("finder-price").textContent = rec.price;
        get("finder-explanation").textContent = rec.why;
        const params = new URLSearchParams();
        params.set("service",rec.serviceName);
        if (rec.plan) params.set("plan",rec.plan);
        params.set("scope",rec.scope);
        cta.href = "/contact.html?" + params.toString();
      }
    };
    finderType.addEventListener("change",updateFinder);
    finderNeed.addEventListener("change",updateFinder);
    updateFinder();
    const openFromHash = () => {
      const panel = get("project-finder");
      if (panel && window.location.hash === "#project-finder") panel.open = true;
    };
    window.addEventListener("hashchange",openFromHash);
    openFromHash();
  }
  const faqSearch = get("faq-search");
  if (faqSearch) {
    const questions = [...document.querySelectorAll("[data-faq-topic]")];
    const status = get("faq-status");
    const filter = () => {
      const query = faqSearch.value.trim().toLocaleLowerCase();
      let count = 0;
      for (const question of questions) {
        const match = !query || question.textContent.toLocaleLowerCase().includes(query);
        question.hidden = !match;
        if (match) count++;
      }
      status.textContent = query ? (count ? count + (count === 1 ? " matching question" : " matching questions") : "No matching questions. Try another term or contact us.") : "";
    };
    faqSearch.addEventListener("input",filter);
    filter();
  }
  const form = get("quoteForm");
  if (!form) return;
  const service = get("service"), phone = get("phone"), planBox = get("plan-selected"), planLabel = get("plan-label");
  let selectedPlan = "", planService = "", finderScope = "";
  const auditFields = document.querySelector(".extra");
  const serviceExists = value => !!value && Array.from(service.options).some(opt => opt.value === value);
  const plans = {"Starter website":"Business website","Business / Clinic website":"Business website","Advanced website":"Advanced / custom website"};
  function syncAuditFields() {
    if (auditFields && ["Free website audit","Redesign an existing website"].includes(service.value)) auditFields.open = true;
  }
  function setPlan(plan, overrideService) {
    selectedPlan = has(plans,plan) ? plan : "";
    finderScope = "";
    planService = selectedPlan ? (serviceExists(overrideService) ? overrideService : plans[selectedPlan]) : "";
    planBox.hidden = !selectedPlan;
    planLabel.textContent = selectedPlan ? "Selected package: " + selectedPlan : "";
    if (selectedPlan) service.value = planService;
    syncAuditFields();
  }
  function chooseService(value) {
    if (serviceExists(value)) { setPlan(""); service.value = value; syncAuditFields(); }
  }
  get("clear-plan").addEventListener("click", () => setPlan(""));
  service.addEventListener("change", () => {
    if (selectedPlan && service.value !== planService) setPlan("");
    finderScope = "";
    syncAuditFields();
  });
  const requestedService = query.get("service");
  if (requestedService) chooseService(requestedService);
  const requestedPlan = query.get("plan");
  if (has(planLinks,requestedPlan)) setPlan(planLinks[requestedPlan],requestedService);
  const requestedScope = query.get("scope");
  if (has(scopeLabels,requestedScope) && serviceExists(service.value)) finderScope = scopeLabels[requestedScope];
  if (query.get("timeline") === "week") {
    if (auditFields) auditFields.open = true;
    get("timeline").value = "Within 1 week";
  }
  function validatePhone() {
    const value = phone.value.trim(), digits = value.replace(/\D/g,"");
    const valid = /^\+?[\d\s().-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    phone.setCustomValidity(!value || valid ? "" : "Enter a valid phone number with 10 to 15 digits.");
  }
  phone.addEventListener("invalid", () => { if (auditFields) auditFields.open = true; });
  phone.addEventListener("input",validatePhone);
  phone.addEventListener("blur",validatePhone);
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
      "Requirements: " + value("details"),
      ...(finderScope ? ["Suggested scope: " + finderScope] : []),
      ...(source ? ["Found you via: " + source] : [])
    ].join("\n");
    window.open("https://wa.me/919626268609?text=" + encodeURIComponent(msg),"_blank","noopener");
  });
})();
