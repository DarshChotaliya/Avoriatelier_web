import Image from 'next/image';
import type { Guide } from '@/lib/types';
import { getLocalSite, getT } from '@/lib/i18n-server';
import { Invite, PageIntro } from './Blocks';
import { Reveal } from './Motion';

export async function GuideView({ guide }: { guide: Guide }) {
  const t = await getT();
  const { photos } = await getLocalSite();
  return (
    <div className="page">
      <PageIntro eyebrow={t('Guide')} title={guide.title} intro={guide.intro} />
      <div className="guide">
        <div className="guide-media"><Image src={guide.image.url} alt={guide.image.alt} fill priority sizes="(max-width: 900px) 100vw, 45vw" /></div>
        <div className="guide-list">
          {guide.sections.map((s, i) => (
            <Reveal key={s.title}><b>{String(i + 1).padStart(2, '0')}</b><h2>{s.title}</h2><p>{s.text}</p></Reveal>
          ))}
        </div>
      </div>
      <Invite image={photos.banners.guides.url} title={t('Still have a question?')} text={t('See a stone in front of you and ask us anything.')} href="/contact" label={t('Write to us')} />
    </div>
  );
}
