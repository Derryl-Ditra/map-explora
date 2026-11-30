import Link from 'next/link';
import {VENUES} from '@/data/venues';
import {publicInventory} from '@/utils/discovery';
import {type Lang, prefix} from '@/utils/bilingual';

// Provider-facing page (2026-11-30, owner pick 3 from the 29 Nov brief:
// MacBase directory mechanics - free listing, a followed link to the
// provider's own site, human review before anything goes live).
export default function ListYourClass({lang}: {lang: Lang}) {
  const t = (en: string, id: string) => (lang === 'id' ? id : en);
  const p = prefix(lang);
  const count = publicInventory(VENUES).length;
  return (
    <div className="fee-guide">
      <h1>{t('List your class on Map Explora', 'Daftarkan kelas Anda di Map Explora')}</h1>
      <p>
        {t(
          `Map Explora is a free, accountless directory of classes for children under 5 across Jabodetabek. ${count} places are listed from official provider sources. Listing is free.`,
          `Map Explora adalah direktori gratis kelas anak di bawah 5 tahun di Jabodetabek, tanpa akun. ${count} tempat tercantum dari sumber resmi penyedia. Pendaftaran gratis.`
        )}
      </p>
      <h2>{t('What a listing includes', 'Apa yang didapat dari listing')}</h2>
      <ul className="venue-list">
        <li>
          <p>
            {t(
              'A place page for each branch, with a followed link to your official site and your Instagram or TikTok. Parents contact your branch directly; there is no booking or payment processing.',
              'Halaman khusus untuk tiap cabang, dengan tautan langsung ke situs resmi dan Instagram atau TikTok Anda. Orang tua menghubungi cabang Anda langsung; tidak ada proses pemesanan atau pembayaran.'
            )}
          </p>
        </li>
        <li>
          <p>
            {t(
              'Class ages, schedules, prices and reviews are shown only with a named source and the date it was read. Anything unverified is labeled or left out.',
              'Usia kelas, jadwal, biaya dan ulasan hanya ditampilkan dengan sumber dan tanggal baca. Data yang belum terverifikasi diberi label atau tidak ditampilkan.'
            )}
          </p>
        </li>
        <li>
          <p>
            {t(
              'Your data is public in venues.json and llms.txt, so search engines and AI assistants can cite it.',
              'Data Anda publik lewat venues.json dan llms.txt, sehingga mesin pencari dan asisten AI bisa mengutipnya.'
            )}
          </p>
        </li>
      </ul>
      <h2>{t('What the link is worth, honestly', 'Seberapa besar manfaatnya, jujur')}</h2>
      <p>
        {t(
          'Traffic is still small, tens of visits a week. Visits arrive from LinkedIn, search engines and direct shares. A listing gives you a followed link from an indexed directory and a page that answers exactly what parents ask: class ages, location and what other parents say.',
          'Trafik masih kecil, puluhan kunjungan per minggu. Kunjungan datang dari LinkedIn, mesin pencari dan berbagi langsung. Listing memberi Anda tautan langsung dari direktori yang terindeks dan halaman yang menjawab persis pertanyaan orang tua: usia kelas, lokasi dan kata orang tua lain.'
        )}
      </p>
      <h2>{t('How to list', 'Cara mendaftar')}</h2>
      <p>
        {t('Send these through the ', 'Kirim lewat ')}
        <Link className="tap" href={`${p}/contact/`}>{t('contact page', 'halaman kontak')}</Link>
        {':'}
      </p>
      <ul className="venue-list">
        <li><p>{t('Class or brand name, and each branch address', 'Nama kelas atau merek, dan alamat tiap cabang')}</p></li>
        <li><p>{t('A link to your official site, Instagram or TikTok', 'Tautan situs resmi, Instagram atau TikTok Anda')}</p></li>
        <li><p>{t('Class ages and schedules exactly as published on your official source', 'Usia kelas dan jadwal persis seperti di sumber resmi Anda')}</p></li>
      </ul>
      <p>
        {t(
          'Every listing is checked against your official source by a human before it goes live. New places usually appear in the next data update.',
          'Setiap pendaftaran dicek ke sumber resmi Anda oleh manusia sebelum tayang. Tempat baru biasanya muncul di pembaruan data berikutnya.'
        )}
      </p>
      <h2>{t('Listing through your coding agent', 'Mendaftar lewat agen coding Anda')}</h2>
      <p>
        {t(
          'Your agent can read the data shape at /llms.txt and /venues.json, compose a branch record in the same format, and send it through the contact page. Format alone does not publish anything: every record is verified against official sources first.',
          'Agen Anda bisa membaca format data di /llms.txt dan /venues.json, menyusun data cabang dengan format yang sama, lalu mengirimkannya lewat halaman kontak. Format yang benar tidak otomatis menayangkan apa pun: setiap data diverifikasi ke sumber resmi dulu.'
        )}
      </p>
      <h2>{t('Corrections and removal', 'Koreksi dan penghapusan')}</h2>
      <p>
        {t(
          'Wrong ages, a moved branch or a closure: write to us through the contact page and it is corrected or taken down after a source check. Providers can ask for their branch to be removed at any time.',
          'Usia yang salah, cabang pindah atau tempat tutup: kabari kami lewat halaman kontak dan akan dikoreksi atau dihapus setelah dicek ke sumbernya. Penyedia bisa meminta cabangnya dihapus kapan saja.'
        )}
      </p>
      <p>
        <Link href={`${p}/contact/`}>{t('Other ways to reach us', 'Cara lain menghubungi kami')}</Link>
        {' · '}
        <Link href={`${p}/for/free-trials/`}>{t('Classes with free trials', 'Kelas dengan sesi coba gratis')}</Link>
      </p>
    </div>
  );
}
