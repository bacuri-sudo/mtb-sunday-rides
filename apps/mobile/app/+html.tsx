import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

import { colors } from '@/constants/Theme';

// This file is web-only and used to configure the root HTML for every
// web page during static rendering.
// The contents of this function only run in Node.js environments and
// do not have access to the DOM or browser APIs.
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no" />
        <meta name="theme-color" content={colors.white} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />

        {/* PWA: manifest + iOS icons */}
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/icons/icon-180.png" />

        {/* Google Fonts for web — preconnect for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Staatliches&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />

        {/*
          Disable body scrolling on web. This makes ScrollView components work closer to how they do on native.
          However, body scrolling is often nice to have for mobile web. If you want to enable it, remove this line.
        */}
        <ScrollViewStyleReset />

        <script
          dangerouslySetInnerHTML={{
            __html: `(function () {
  try {
    var lang = null;
    try { lang = localStorage.getItem('language'); } catch (e) {}
    if (lang === 'en') document.documentElement.lang = 'en';
    else document.documentElement.lang = 'pt-BR';
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var pref = null;
    try { pref = localStorage.getItem('theme-preference'); } catch (e) {}
    var apply = function () {
      var dark = pref === 'dark' || (pref !== 'light' && mq.matches);
      var bg = dark ? '${colors.deep}' : '${colors.white}';
      document.documentElement.style.backgroundColor = bg;
      document.body.style.backgroundColor = bg;
      document.documentElement.style.setProperty('--sr-bg', bg);
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      var themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) themeMeta.setAttribute('content', bg);
    };
    apply();
    mq.addEventListener('change', apply);
  } catch (e) {}
})();`,
          }}
        />

        <style dangerouslySetInnerHTML={{ __html: designSystemWebStyles }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const designSystemWebStyles = `:root {
  --sr-deep: #161b13;
  --sr-olive: #2d3329;
  --sr-terrain: #84907f;
  --sr-ice: #dde2e4;
  --sr-white: #ffffff;
  --sr-yellow: #f8b275;
  --sr-forest: #e2ffcc;
  --sr-bg: #ffffff;
}

.ios-pwa-top-fix {
  display: none;
}

@media (display-mode: standalone) {
  #root {
    box-sizing: border-box;
    padding-top: env(safe-area-inset-top, 0px);
  }

  /* Satisfy iOS 26+ WebKit's standalone top-edge color sampler with a real
     fixed opaque element so iOS doesn't paint a frosted blur above the header. */
  .ios-pwa-top-fix {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: max(env(safe-area-inset-top, 0px), 12px);
    background-color: var(--sr-bg);
    z-index: 2147483647;
    pointer-events: none;
  }

  .ios-pwa-top-fix--full-bleed {
    height: env(safe-area-inset-top, 0px);
  }
}

/* Hide scrollbars for Expo web ScrollView */
*::-webkit-scrollbar {
  width: 0;
  height: 0;
}
`;
