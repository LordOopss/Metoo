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
  let box;
  const show=()=>{
    if(box){box.hidden=false;return;}
    box=document.createElement('aside');
    box.setAttribute('aria-label','Preferencias de estadísticas');
    box.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;max-width:440px;z-index:60;background:#fff;border:1px solid #e9b6c5;border-radius:16px;padding:14px;box-shadow:0 4px 24px #0002;font-size:14px;color:#333';
    const title=document.createElement('strong'); title.textContent='Privacidad y estadísticas';
    const info=document.createElement('p'); info.textContent='¿Permites estadísticas de uso con Google Analytics para mejorar la tienda? Puede usar cookies para medir visitas y productos. Es opcional; el catálogo funciona igual si rechazas.';
    const controls=document.createElement('div'); controls.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
    for(const [label,yes] of [['Aceptar estadísticas',true],['No permitir',false]]){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.style.cssText='padding:8px 12px;border:1px solid #c76b89;border-radius:10px;background:'+(yes?'#fce7f3':'#fff')+';color:#861744';
      b.addEventListener('click',()=>{choice(yes);box.hidden=true;});controls.appendChild(b);
    }
    box.append(title,info,controls);document.body.appendChild(box);
  };
  if(!hostnameOK)return;
  document.addEventListener('DOMContentLoaded',()=>{
    document.getElementById('metooPrivacy')?.addEventListener('click',show);
    if(getChoice()==='yes')start();
    else if(getChoice()!=='no')show();
  });
})("G-LMXT6PTW70");
