import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'LCK Analytics',
    template: '%s · LCK Analytics',
  },
  description: 'Riot 공식 LoL Esports API와 Oracle\'s Elixir 기반 LCK 경기 분석 플랫폼',
  keywords: ['LCK', 'League of Legends', 'LoL', 'esports', 'analytics', 'Oracle Elixir'],
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'LCK Analytics',
    description: '소환사의 협곡, 데이터로 읽는다.',
    type: 'website',
    locale: 'ko_KR',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* Prevent theme flash: apply stored theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('lck-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme='dark';}var l=localStorage.getItem('lck-locale');if(l==='en'||l==='ko'){document.documentElement.lang=l;}}catch(e){}})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
