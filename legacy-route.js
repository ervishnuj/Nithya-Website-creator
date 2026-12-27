(() => {
  "use strict";
  const routes = {"#services":"/services.html","#work":"/portfolio.html","#approach":"/portfolio.html#approach","#pricing":"/pricing.html","#project-finder":"/pricing.html#project-finder","#faq":"/faq.html","#contact":"/contact.html","#audit":"/services.html#audit"};
  const params = new URLSearchParams(location.search);
  const target = Object.prototype.hasOwnProperty.call(routes,location.hash) ? routes[location.hash] :
    ((!location.hash || location.hash === "#home") && (params.has("service") || params.has("plan")) ? "/contact.html" : "");
  if (target) {
    const url = new URL(target,location.origin);
    url.search = location.search;
    location.replace(url.toString());
  }
})();