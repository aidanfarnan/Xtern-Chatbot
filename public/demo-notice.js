// Demo warning shown on every page. The banner is always visible; the full notice must be
// acknowledged once per browser session before the demo can be used.
(function () {
  const KEY = "demo-notice-accepted";
  const notice = document.getElementById("demoNotice");
  if (!notice) return;
  let accepted = false;
  try { accepted = sessionStorage.getItem(KEY) === "yes"; } catch {}
  if (!accepted) {
    notice.hidden = false;
    document.body.classList.add("notice-open");
    notice.querySelector("[data-accept]").focus();
  }
  notice.querySelector("[data-accept]").addEventListener("click", () => {
    try { sessionStorage.setItem(KEY, "yes"); } catch {}
    notice.hidden = true;
    document.body.classList.remove("notice-open");
  });
  notice.querySelector("[data-leave]").addEventListener("click", () => {
    window.location.replace("https://www.google.com/search?q=weather");
  });
})();
