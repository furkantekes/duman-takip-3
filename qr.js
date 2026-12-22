"use strict";
(() => {
  const $=id=>document.getElementById(id),cfg=window.DUMAN_CONFIG;
  cfg.zones.forEach(z=>$("qr-zone").add(new Option(z.name,z.id)));
  if(location.protocol==="https:")$("site-url").value=new URL("./",location.href).href;
  let current=null;
  function clear(){current=null;$("qr-poster").hidden=true;$("save-qr").disabled=true;$("print-qr").disabled=true;$("qr-error").textContent="";}
  $("site-url").addEventListener("input",clear);$("qr-zone").addEventListener("change",clear);
  $("qr-form").addEventListener("submit",event=>{
    event.preventDefault();clear();
    try{
      const u=new URL($("site-url").value.trim());
      if(u.protocol!=="https:"||u.username||u.password||["localhost","127.0.0.1"].includes(u.hostname))throw Error("Telefonlar\u0131n eri\u015febildi\u011fi HTTPS yay\u0131n adresini kullan\u0131n.");
      if(u.hostname==="github.com")throw Error("Bu depo adresi. Settings > Pages > Visit site ile a\u00e7\u0131lan adresi kullan\u0131n.");
      if(u.pathname.endsWith("qr.html"))u.pathname=u.pathname.replace(/qr\.html$/,"index.html");
      if(!u.pathname.endsWith("/")&&!u.pathname.endsWith(".html"))u.pathname+="/";
      u.search="";u.hash="";
      const zone=cfg.zones.find(z=>z.id===$("qr-zone").value);if(!zone)throw Error("B\u00f6lge se\u00e7in.");
      u.searchParams.set("bolge",zone.id);if(u.href.length>1400)throw Error("Adres \u00e7ok uzun.");
      const qr=new window.DumanQR(-1,3);qr.addData(u.href);qr.make();
      const c=$("qr-canvas"),n=qr.getModuleCount(),cell=10,margin=4;c.width=c.height=(n+margin*2)*cell;
      const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle="#000";
      for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+margin)*cell,(y+margin)*cell,cell,cell);
      $("qr-title").textContent=zone.name;$("qr-url").textContent=u.href;$("qr-open").href=u.href;
      $("qr-poster").hidden=false;$("save-qr").disabled=false;$("print-qr").disabled=false;current={id:zone.id,url:u.href};
    }catch(e){$("qr-error").textContent=e.message||"QR olu\u015fturulamad\u0131.";}
  });
  $("save-qr").addEventListener("click",()=>{if(!current)return;const a=document.createElement("a");a.download="duman-takip-"+current.id+".png";a.href=$("qr-canvas").toDataURL("image/png");a.click();});
  $("print-qr").addEventListener("click",()=>{if(current)window.print();});
})();
