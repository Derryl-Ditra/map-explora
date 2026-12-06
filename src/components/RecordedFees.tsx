import './recorded-fees.css';
import type { PriceListing } from '@/types/venue';
import { placeText } from '@/utils/placeLanguage';
function fmtDate(iso:string,lang:'en'|'id'):string{const d=new Date(iso+'T00:00:00Z');return Number.isNaN(d.getTime())?iso:d.toLocaleDateString(lang==='id'?'id-ID':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}

export default function RecordedFees({prices,lang}:{prices?:PriceListing[];lang:'en'|'id'}) {
 const t=(en:string,id:string)=>lang==='id'?id:en;
 return <div className="recorded-fees">
  {!prices?.length?<p className="fee-missing">{t('No price recorded. Ask the branch; this does not mean free.','Biaya belum tercatat. Tanyakan ke cabang; bukan berarti gratis.')}</p>:prices.map((p,i)=><article className="fee-item" key={i}>
   <strong className="fee-amount">{p.listPriceIdr?<s className="fee-old">{'Rp\u00A0'}{p.listPriceIdr.toLocaleString('id-ID')}</s>:null}<span className="fee-nowrap">{'Rp\u00A0'}{p.amountIdr.toLocaleString('id-ID')}{p.amountIdrMax?'\u2013'+p.amountIdrMax.toLocaleString('id-ID').replace(/^Rp\s*/,''):''}</span>{p.listPriceIdr?<span className="promo-tag">{t('promo','promo')}</span>:null}</strong>
   <p>{placeText(p.unit,lang,t('See source unit','Lihat satuan di sumber'))}</p>
   <span className="place-tag">{p.sourceKind==='official'?t('Official source','Sumber resmi'):t('Partner listing','Daftar mitra')}</span>
   <p>{placeText(p.label,lang,t('See source for the product','Lihat rincian produk di sumber'))}</p>
   {p.note&&p.note.split('; ').map((row,ri)=><p key={ri}>{placeText(row,lang,t('Read the conditions at the source before paying.','Baca syarat di sumber sebelum membayar.'))}</p>)}
   {p.schedule&&<p>{placeText(p.schedule,lang,t('Confirm the schedule with the branch.','Tanyakan jadwal ke cabang.'))}</p>}
   <a href={p.sourceUrl}>{t('Price source','Sumber biaya')}</a>
   <small>{t('Read','Dibaca')}: {fmtDate(p.checkedAt,lang)}</small>
  </article>)}
 </div>;
}
