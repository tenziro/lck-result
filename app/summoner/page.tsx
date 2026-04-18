import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageHero } from '@/components/layout/PageHero';
import { SummonerSearch } from '@/components/summoner/SummonerSearch';

export const metadata = {
  title: 'Summoner · LCK Analytics',
};

export default function SummonerPage() {
  return (
    <>
      <SiteHeader active="Summoner" />

      <PageHero
        eyebrow="Riot Games API · match-v5"
        title="Summoner lookup"
        description="Riot ID로 소환사의 솔로/자유 랭크 정보와 최근 경기 기록을 조회해요. 프로 선수의 솔로큐 계정도 똑같이 검색 가능."
      />

      <section className="py-12">
        <div className="max-w-[900px] mx-auto px-8">
          <SummonerSearch />
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
