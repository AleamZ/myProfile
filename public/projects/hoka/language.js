const markets = {
 en:['English','HOKA: Bloodfin Saga','EN'],
 vi:['Tiếng Việt','HOKA: Huyết Mạch Ngũ Hành','VI'],
 'zh-Hans':['简体中文','HOKA：五行鳞脉','简中'],
 'zh-Hant':['繁體中文','HOKA：五行鱗脈','繁中'],
 ja:['日本語','HOKA：五行血脈','JA'],
 ko:['한국어','HOKA: 오행혈전','KO'],
 th:['ไทย','HOKA: สายเลือดห้าธาตุ','TH'],
 id:['Bahasa Indonesia','HOKA: Legenda Ikan Sakti','ID'],
 'es-419':['Español (Latinoamérica)','HOKA: Aletas de Leyenda','LAT'],
 'es-ES':['Español (España)','HOKA: Aletas de Leyenda','ES'],
 'pt-BR':['Português (Brasil)','HOKA: Cardume Lendário','BR'],
 fr:['Français','HOKA: Sang-Froid Légendaire','FR'],
 de:['Deutsch','HOKA: Legenden der Tiefe','DE'],
 ru:['Русский','HOKA: Легенды глубин','RU'],
 fil:['Filipino','HOKA: Alamat ng Palaisdaan','FIL']
};
for (const key of Object.keys(markets)) if (!['en','vi','ko'].includes(key)) delete markets[key];
const latin = translations['es-419'];
translations['es-ES'] = {...latin,video:'Ver vídeo',error:'Vídeo no disponible',
 stories:latin.stories.map(s=>s.replace('tazón','cuenco').replace('al frente','delante'))};
const picker=document.getElementById('lang');
const flagFile=code=>'assets/flags/'+({'es-419':'mx','es-ES':'es','pt-BR':'br',fil:'ph'}[code]??code)+'.png';
const languages=document.getElementById('languages');
function toggleLanguages(open,focus=false){
 languages.hidden=!open;
 picker.setAttribute('aria-expanded',open);
 if(open)languages.querySelector('[aria-pressed=true]').focus({preventScroll:false});
 else if(focus)picker.focus({preventScroll:true});
}
for(const [code,[name]] of Object.entries(markets)){
 const button=document.createElement('button'),icon=new Image();
 icon.alt=''; icon.src=flagFile(code);
 button.lang=code;button.value=code;
 button.append(icon,name);
 button.onclick=()=>{
   picker.value=code;
   toggleLanguages(false,true);
   picker.dispatchEvent(new Event('change'));
 };
 languages.append(button);
}
picker.onclick=()=>toggleLanguages(languages.hidden);
document.addEventListener('click',e=>{if(!e.target.closest('.language'))toggleLanguages(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('.language'))toggleLanguages(false)});
document.addEventListener('keydown',e=>{
 if(languages.hidden)return;
 if(e.key==='Escape')toggleLanguages(false,true);
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();
   const list=[...languages.children],i=list.indexOf(document.activeElement);
   list[e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
 }
});
let locale='en', copy;
function setLanguage(code){
 locale=Object.hasOwn(markets,code)?code:'en';
 copy=translations[locale];
 picker.value=locale;
 document.getElementById('flag').src=flagFile(locale);
 for(const button of languages.children)button.setAttribute('aria-pressed',button.value===locale);
 const [,title,short]=markets[locale];
 document.documentElement.lang=locale;
 document.title=title+' | SMEW Studio';
 document.querySelector('h1').textContent=title;
 document.querySelector('.logo').alt=title;
 document.getElementById('shortLang').textContent=short;
 picker.ariaLabel=copy?.language??(locale==='vi'?'Ngôn ngữ':'Language');
 document.getElementById('burger').ariaLabel=copy?.menu??'Menu';
 const apple=locale==='fil'?'':locale==='es-419'?'App Store (México) · ':'App Store · ';
 document.getElementById('platforms').textContent=title+' — '+apple+'Google Play';
}
let savedLocale;
try{savedLocale=localStorage.getItem('pp-lang') || localStorage.getItem('hoka.lang')}catch{}
setLanguage(savedLocale);
