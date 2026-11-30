import '@/app/guides.css';
import {GuideShell} from '@/components/GuideContent';
import ListYourClass from '@/components/ListYourClass';
import {guideMetadata} from '@/utils/bilingual';
export const metadata=guideMetadata('id','/list-your-class/','Daftarkan kelas Anda di Map Explora','Listing gratis untuk penyedia kelas anak di bawah 5 tahun di Jabodetabek. Tiap cabang tertaut ke situs resmi Anda; data dicek manusia sebelum tayang.');
export default function Page(){return <GuideShell lang="id" path="/list-your-class/"><ListYourClass lang="id"/></GuideShell>;}
