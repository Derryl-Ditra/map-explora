import '@/app/guides.css';
import {GuideShell} from '@/components/GuideContent';
import ListYourClass from '@/components/ListYourClass';
import {guideMetadata} from '@/utils/bilingual';
export const metadata=guideMetadata('en','/list-your-class/','List your class on Map Explora','Free listing for under-5 class providers in Jabodetabek. Every branch links to your official site; a human verifies details before anything goes live.');
export default function Page(){return <GuideShell lang="en" path="/list-your-class/"><ListYourClass lang="en"/></GuideShell>;}
