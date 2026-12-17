// Metoo Analytics 1.1 | Mantiene ID, eventos y preferencias de la versión 1.0.
(function browser(MID) {
  'use strict';
  const key = 'metoo_analytics_consent_v1';
  const hostnameOK = location.hostname === 'metoo-baby.pages.dev';
  let enabled = false, loaded = false, sent = 0;
  const lastViews = new Map();
  const safe = x => String(x ?? '').slice(0, 100);
  const disableKey = 'ga-disable-'+MID;
  const page = location.origin + location.pathname;
  const ref = (()=>{try {return document.referrer ? new URL(document.referrer).origin+'/' : '';}catch{return '';}})();
  const emit = (name, params={}) => {
    try {
      if (!enabled || !loaded || sent >= 100) return;
      sent++;
      window.gtag('event',name,{...params,page_location:page,page_referrer:ref,send_to:MID});
    } catch {}
  };
  function start() {
    if (!hostnameOK || enabled) return;
    enabled=true; window[disableKey]=false;
    if (loaded) {
      window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      return;
    }
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',MID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:page,page_referrer:ref});
    const tag=document.createElement('script');
    tag.async=true; tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(MID);
    document.head.appendChild(tag);
    loaded=true;
    emit('page_view');
  }
  function stop() {
    enabled=false; window[disableKey]=true;
    if(loaded) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    for(const cookie of document.cookie.split(';')){
      const name=cookie.split('=')[0].trim();
      if(/^_ga(?:_|$)/.test(name)){
        document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure';
        document.cookie=name+'=; Max-Age=0; Path=/; Domain='+location.hostname+'; SameSite=Lax; Secure';
      }
    }
  }
  const getChoice=()=>{try{return localStorage.getItem(key);}catch{return null;}};
  function choice(yes){try{localStorage.setItem(key,yes?'yes':'no');}catch{} if(yes)start();else stop();}
  const product = p => ({item_id:safe(p.id),item_name:safe(p.nombre)+' ['+safe(p.codigo).slice(0,25)+']',item_category:safe(p.seccion),item_category2:safe(p.categoria),quantity:1});
  window.MetooAnalytics = Object.freeze({
    item(name,p){
      try{
        if(!enabled||!p||!['view_item','add_to_cart','remove_from_cart'].includes(name))return;
        if(name==='view_item'){
          const now=Date.now(), k=String(p.id);
          if(now-(lastViews.get(k)||0)<5000)return;
          lastViews.set(k,now);
        }
        const item=product(p);
        // GA4 accepts a name or ID; no estimated revenue is sent.
        item.item_name=safe(item.item_name);
        emit(name,{items:[item]});
      }catch{}
    },
    category(section,category){emit('category_select',{metoo_section:safe(section),metoo_category:safe(category)});},
    whatsapp(method,p){emit('whatsapp_click',{metoo_method:method,...(p?{metoo_product_code:safe(p.codigo)}:{})});}
  });
  // Metoo Analytics 1.1 — centered, accessible consent dialog.
  let box, heading;
  const show=()=>{
    if(!box){
      box=document.createElement('dialog');
      box.id='metooAnalyticsDialog';
      box.setAttribute('aria-labelledby','metooAnalyticsTitle');
      box.setAttribute('aria-describedby','metooAnalyticsInfo');
      box.style.cssText='position:fixed;inset:0;margin:auto;width:calc(100% - 32px);max-width:440px;max-height:calc(100% - 32px);overflow:auto;box-sizing:border-box;border:1px solid #e9b6c5;border-radius:24px;padding:clamp(18px,5vw,30px);background:#fff;color:#28232a;box-shadow:0 16px 60px #45223736;font-family:inherit;font-size:15px;line-height:1.55;text-align:center;z-index:1000';
      const css=document.createElement('style');
      css.textContent='#metooAnalyticsDialog::backdrop{background:rgba(51,31,42,.44)} #metooAnalyticsDialog button:focus-visible{outline:3px solid #9d174d;outline-offset:3px}';
      document.head.appendChild(css);
      const mark=document.createElement('div');
      mark.setAttribute('aria-hidden','true');mark.textContent='M';
      mark.style.cssText='display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin:0 auto 12px;background:#fde8e9;color:#9d174d;font-size:25px;font-weight:800;border-radius:50%';
      heading=document.createElement('h2');
      heading.id='metooAnalyticsTitle';heading.tabIndex=-1;
      heading.textContent='¡Bienvenido a Metoo Baby!';
      heading.style.cssText='font-size:clamp(20px,5vw,24px);font-weight:800;color:#831843;margin:0 0 8px;line-height:1.25';
      const info=document.createElement('p');
      info.id='metooAnalyticsInfo';
      info.textContent='¿Nos permites conocer qué productos interesan más a nuestros clientes? Usamos Google Analytics y sus cookies para medir visitas e interacciones y mejorar nuestro catálogo.';
      info.style.cssText='margin:12px 0 16px;color:#49424a';
      const controls=document.createElement('div');
      controls.style.cssText='display:grid;grid-template-columns:1fr;gap:10px';
      for(const [label,yes] of [['Aceptar estadísticas',true],['Continuar sin estadísticas',false]]){
        const b=document.createElement('button');b.type='button';b.textContent=label;
        // Equal-sized, equally visible choices; neither is selected by default.
        b.style.cssText='width:100%;min-height:48px;padding:10px 14px;border:1px solid #c76b89;border-radius:12px;background:#fce7f3;color:#831843;font:inherit;font-weight:700;cursor:pointer';
        b.addEventListener('click',()=>{
          choice(yes);
          if(typeof box.close==='function'&&box.open)box.close();else box.removeAttribute('open');
        });
        controls.appendChild(b);
      }
      const note=document.createElement('p');
      note.style.cssText='font-size:12px;color:#5d5660;margin:14px 0 0';
      note.textContent='Es opcional. Puedes comprar de la misma forma sin aceptar y cambiar tu decisión desde Privacidad y estadísticas, al pie de la página.';
      box.append(mark,heading,info,controls,note);document.body.appendChild(box);
    }
    if(box.open)return;
    if(typeof box.showModal==='function'){
      try{box.showModal();}catch{box.setAttribute('open','');}
    }else box.setAttribute('open','');
    heading.focus();
  };
  if(!hostnameOK)return;
  document.addEventListener('DOMContentLoaded',()=>{
    document.getElementById('metooPrivacy')?.addEventListener('click',show);
    if(getChoice()==='yes')start();
    else if(getChoice()!=='no')show();
  });
})("G-LMXT6PTW70");
