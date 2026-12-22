"use strict";
(() => {
  const cfg=window.DUMAN_CONFIG,$=id=>document.getElementById(id);
  const btn=$("push-enable"),off=$("push-disable"),key="duman-push-consent-v2";
  let sdk=null,loading=false,busy=false;
  function view(title,hint,label,disabled=false){$("push-state").textContent=title;$("push-hint").textContent=hint;btn.textContent=label;btn.disabled=disabled;}
  function remember(value){try{localStorage.setItem(key,String(value));}catch(_) {}}
  function remembered(){try{return localStorage.getItem(key)==="true";}catch(_){return false;}}
  function update(){
    if(!sdk)return;
    const s=sdk.User.PushSubscription,permission=sdk.Notifications.permission;
    off.hidden=!(s.optedIn || (permission&&s.id));
    $("push-subscription").textContent=s.id?"Abonelik kimli\u011fi: "+s.id:"";
    if(permission&&s.optedIn&&s.id&&s.token){view("Abonelik a\u00e7\u0131k","OneSignal panelinden kendi test cihaz\u0131n\u0131za mesaj g\u00f6nderin. Sens\u00f6r tetiklemeli otomatik g\u00f6nderim hen\u00fcz kurulmad\u0131.","Abonelik a\u00e7\u0131k",true);}
    else if(Notification.permission==="denied"){view("\u0130zin kapal\u0131","Telefonun bildirim ayarlar\u0131n\u0131 kontrol edin. Reddedilen izin kendili\u011finden tekrar a\u00e7\u0131lamaz.","\u0130zin ayarlardan a\u00e7\u0131lmal\u0131",true);}
    else if(busy){view("Abonelik i\u015fleniyor","Sistemin izin penceresini yan\u0131tlay\u0131n.","\u0130zin i\u015flemi s\u00fcr\u00fcyor",true);}
    else{view("Bildirim aboneli\u011fi bekleniyor","A\u015fa\u011f\u0131daki d\u00fc\u011fmeye dokunun; sistem sorarsa izin verin.",permission?"Aboneli\u011fi etkinle\u015ftir":"Bildirim izni ver");}
  }
  function allowed(){
    if(!cfg.oneSignalAppId){view("OneSignal kurulumu bekleniyor","BILDIRIM_KURULUMU.txt ad\u0131mlar\u0131n\u0131 uygulay\u0131n. ayarlar.js i\u00e7ine yaln\u0131zca OneSignal App ID yaz\u0131l\u0131r.","Kurulum tamamlanmad\u0131",true);return false;}
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cfg.oneSignalAppId)){view("App ID ge\u00e7ersiz","REST API Key de\u011fil, App ID gerekir.","Ayar\u0131 d\u00fczeltin",true);return false;}
    if(location.protocol!=="https:"){view("HTTPS yay\u0131n\u0131 gerekiyor","GitHub Pages'teki https adresini kullan\u0131n; dosyaya \u00e7ift t\u0131klamak bildirim i\u00e7in yeterli de\u011fil.","Yay\u0131mlanan adresi a\u00e7\u0131n",true);return false;}
    const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
    const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
    if(ios&&!standalone){view("Ana ekrandan a\u00e7\u0131n","Safari > Payla\u015f > Ana Ekrana Ekle. Ard\u0131ndan yeni simgeden a\u00e7\u0131n. iOS 16.4+ gerekir.","Ana ekrana ekleme gerekiyor",true);return false;}
    if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){view("Bu ortamda desteklenmiyor","G\u00fcncel ve uyumlu taray\u0131c\u0131 kullan\u0131n. Gizli tarama kullanmay\u0131n.","Desteklenmiyor",true);return false;}
    return true;
  }
  function load(){
    if(loading||sdk)return;loading=true;remember(true);
    view("Hizmet haz\u0131rlan\u0131yor","Haz\u0131r olunca izin d\u00fc\u011fmesine ayr\u0131ca dokunun.","Haz\u0131rlan\u0131yor",true);
    let failed=false;
    const fail=()=>{failed=true;clearTimeout(timer);view("Kurulum tamamlanamad\u0131","A\u011f\u0131, OneSignal Custom Code ayar\u0131n\u0131, App ID'yi ve push klas\u00f6r\u00fcn\u00fc kontrol edip sayfay\u0131 yenileyin.","Kurulumu kontrol edin",true);};
    const timer=setTimeout(fail,25000);
    window.OneSignalDeferred=window.OneSignalDeferred||[];
    window.OneSignalDeferred.push(async function(OneSignal){try{
      const base=new URL("./",location.href),worker=new URL("push/onesignal/OneSignalSDKWorker.js",base);
      await OneSignal.init({appId:cfg.oneSignalAppId,serviceWorkerPath:worker.pathname.replace(/^\//,""),serviceWorkerParam:{scope:new URL("push/onesignal/",base).pathname},notifyButton:{enable:false},welcomeNotification:{disable:true},autoResubscribe:false,promptOptions:{slidedown:{prompts:[{type:"push",autoPrompt:false}]}}});
      if(failed)return;clearTimeout(timer);sdk=OneSignal;loading=false;
      sdk.Notifications.addEventListener("permissionChange",update);
      sdk.User.PushSubscription.addEventListener("change",update);update();
    }catch(e){console.error("OneSignal setup",e);fail();}});
    const script=document.createElement("script");script.src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";script.defer=true;script.onerror=fail;document.head.append(script);
  }
  btn.addEventListener("click",()=>{
    if(busy)return;if(!sdk){load();return;}busy=true;update();
    // Request directly during the user's tap: no await before optIn.
    Promise.resolve(sdk.User.PushSubscription.optIn()).then(()=>{busy=false;update();}).catch(()=>{busy=false;view("Abonelik a\u00e7\u0131lamad\u0131","\u0130zin ve a\u011f ayarlar\u0131n\u0131 kontrol edin.","Tekrar dene");});
  });
  off.addEventListener("click",()=>{
    if(!sdk||busy)return;busy=true;off.disabled=true;
    Promise.resolve(sdk.User.PushSubscription.optOut()).then(()=>{remember(false);busy=false;update();}).catch(()=>view("Abonelik kapat\u0131lamad\u0131","Telefon ayarlar\u0131ndan kapatabilir veya yeniden deneyebilirsiniz.","Aboneli\u011fi etkinle\u015ftir")).finally(()=>{busy=false;off.disabled=false;});
  });
  if(allowed()){view("Bildirim hizmeti kapal\u0131","\u00d6nce hizmeti ba\u015flat\u0131n, sonra izin d\u00fc\u011fmesine dokunun.","Bildirim kurulumunu ba\u015flat");if(remembered())load();}
})();
