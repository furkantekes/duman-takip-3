"use strict";
(() => {
  const cfg=window.DUMAN_CONFIG, select=document.getElementById("zone-select");
  const id=new URLSearchParams(location.search).get("bolge")||cfg.zones[0]?.id;
  const zone=cfg.zones.find(z=>z.id===id);
  cfg.zones.forEach(z=>select.add(new Option(z.name,z.id)));
  if(!zone)select.add(new Option("Tan\u0131nmayan b\u00f6lge",id||""));
  select.value=id;
  document.getElementById("zone-title").textContent=zone?.name||"B\u00f6lge tan\u0131nm\u0131yor";
  if(!zone){
    document.getElementById("status-title").textContent="B\u00f6lge tan\u0131nm\u0131yor";
    document.getElementById("status-description").textContent="QR koddaki b\u00f6lge projede tan\u0131ml\u0131 de\u011fil. Listeden do\u011fru b\u00f6lgeyi se\u00e7in.";
    document.querySelectorAll("[data-scenario]").forEach(b=>b.disabled=true);
  }
  select.addEventListener("change",()=>{const u=new URL(location.href);u.searchParams.set("bolge",select.value);location.href=u.href;});
  const reset=document.createElement("button");reset.className="test-btn";reset.type="button";
  reset.textContent="Demoyu s\u0131f\u0131rla";reset.addEventListener("click",()=>location.reload());
  document.querySelector("#demo-tools .test-buttons").append(reset);
})();
