"use client";
import { useState } from 'react';
import { Navigation, Phone, Share2 } from 'lucide-react';
import ShareCard from './ui/ShareCard';
import type { Venue } from '@/types/venue';
import { buildMapsLink, canRouteVenue } from '@/utils/mapsLink';
import './app-chrome.css';

// Mobile bottom bar on place screens: Directions, Call, Share with text labels.
export default function PlaceBottomBar({venue,lang}:{venue:Venue;lang:'en'|'id'}){
 const [share,setShare]=useState(false);
 const t=(en:string,id:string)=>lang==='id'?id:en;
 const routable=canRouteVenue(venue);
 return <>
  <nav className="app-bottom" aria-label={t('Place actions','Aksi tempat')}>
   <a className="app-bottom-main" href={buildMapsLink(venue)} aria-label={routable?t('Directions in Google Maps','Rute di Google Maps'):t('Search Maps','Cari di Maps')}><Navigation aria-hidden="true" width={16} height={16}/>{routable?t('Directions','Rute'):t('Search Maps','Cari di Maps')}</a>
   {venue.phone&&<a className="app-bottom-alt" href={'tel:'+venue.phone.replace(/[^+0-9]/g,'')} aria-label={`${t('Call','Telepon')} ${venue.branchName}`}><Phone aria-hidden="true" width={16} height={16}/>{t('Call','Telepon')}</a>}
   <button type="button" className="app-bottom-alt" onClick={()=>setShare(true)}><Share2 aria-hidden="true" width={16} height={16}/>{t('Share','Bagikan')}</button>
  </nav>
  {share&&<ShareCard venue={venue} onClose={()=>setShare(false)}/>}
 </>;
}
