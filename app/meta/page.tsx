import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { MetaPageClient } from '@/components/meta/MetaPageClient';
import { EmptyDataState } from '@/components/ui/EmptyDataState';
import { getMeta } from '@/lib/data';

export default async function MetaPage() {
  const meta = await getMeta();
  const hasData = meta.sampleSize > 0;

  return (
    <>
      <SiteHeader active="Meta" />

      <PageHero
        eyebrow={hasData
          ? `Patch ${meta.patch} · Oracle's Elixir · ${meta.sampleSize.toLocaleString()} rows`
          : "Patch meta · Oracle's Elixir"}
        title="Patch meta"
        description={hasData ? meta.summary : 'Oracle\'s Elixir CSV를 먼저 인제스트해야 티어리스트가 표시돼요.'}
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-8">
          {hasData ? <MetaPageClient meta={meta} /> : <EmptyDataState />}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
