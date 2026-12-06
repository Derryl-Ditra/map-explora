import Link from 'next/link';
import './app-chrome.css';

// App chrome (design language, decided 5 Dec 2026): one top bar on every
// screen with the logo (tap for the map) and EN | ID at the top right. Wide
// screens add the map and guide links. Only strings that already ship are used.
type L='en'|'id';
const w=(lang:L,en:string,id:string)=>lang==='id'?id:en;
export function AppLogo(){return <svg aria-hidden="true" focusable="false" width="32" height="32" viewBox="0 0 48 48"><rect width="48" height="48" rx="11" fill="#1a7a4a"/><g transform="translate(9.0 9.0) scale(1.25)" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 17.5c5.667 4.667 11.333 4.667 17 0" /> <path d="M19 18.5l-2 -8.5l1 -2l2 1l1.5 -1.5l-2.5 -4.5c-5.052 .218 -5.99 3.133 -7 6h-6a3 3 0 0 0 -3 3" /> <path d="M5 18.5l2 -9.5" /> <path d="M8 20l2 -5h4l2 5" /></g></svg>;}
export function AppTopBar({lang,otherHref,mapHref='/',guidesHref,skip}:{lang:L;otherHref:string;mapHref?:string;guidesHref:string;skip?:{href:string;className?:string}}){
 const other:L=lang==='en'?'id':'en';
 return <header className="app-bar">
  {skip&&<a className={skip.className||'app-skip'} href={skip.href}>{w(lang,'Skip to content','Langsung ke isi')}</a>}
  <Link className="app-bar-logo" href={mapHref} aria-label={w(lang,'Map Explora, open the map','Map Explora, buka peta')}><AppLogo/><span>Map Explora</span></Link>
  <nav className="app-bar-links" aria-label={w(lang,'Page navigation','Navigasi halaman')}><Link href={mapHref}>{w(lang,'Map','Peta')}</Link><Link href={guidesHref}>{w(lang,'Class guides','Panduan kelas')}</Link></nav>
  <div className="app-lang" role="group" aria-label={w(lang,'Language','Bahasa')}>
   {(['en','id'] as L[]).map(l=>l===lang?<span key={l} className="app-lang-on" aria-current="true">{l.toUpperCase()}</span>:<Link key={l} href={otherHref} hrefLang={other} lang={other}>{l.toUpperCase()}</Link>)}
  </div>
 </header>;
}
export function AppBottomMap({lang,mapHref='/'}:{lang:L;mapHref?:string}){
 return <nav className="app-bottom" aria-label={w(lang,'Browse views','Pilih tampilan')}><Link className="app-bottom-main" href={mapHref}>{w(lang,'Map','Peta')}</Link></nav>;
}
