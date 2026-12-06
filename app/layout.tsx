import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

const SITE_URL = 'https://www.stayguwahati.in';
const GOOGLE_ADS_ID = 'AW-18591777233';
const GTM_ID = 'GTM-TRM39MBS';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: 'Homestays in Guwahati | StayGuwahati',
    template: '%s | StayGuwahati',
  },

  description:
    'Discover handpicked homestays in Guwahati with trusted local hosts. Explore stays in Uzan Bazar, Paltan Bazar, Ganeshguri, Dispur, Beltola and other Guwahati neighbourhoods.',

  applicationName: 'StayGuwahati',

  alternates: {
    canonical: '/',
  },

  keywords: [
    'homestays in Guwahati',
    'Guwahati homestays',
    'best homestays in Guwahati',
    'stays in Guwahati',
    'Guwahati stays',
    'homestay in Uzan Bazar',
    'homestay in Paltan Bazar',
    'homestay in Ganeshguri',
    'homestay in Dispur',
    'homestay in Beltola',
    'homestay near Guwahati railway station',
    'StayGuwahati',
  ],

  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'StayGuwahati',
    title: 'Homestays in Guwahati | StayGuwahati',
    description:
      'Discover handpicked homestays in Guwahati with trusted local hosts. Explore local neighbourhoods and find a comfortable stay in Guwahati.',
    locale: 'en_IN',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Homestays in Guwahati | StayGuwahati',
    description:
      'Discover handpicked homestays in Guwahati with trusted local hosts.',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  icons: {
    icon: [
      {
        url: '/favicon.ico',
        sizes: 'any',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){
              w[l]=w[l]||[];
              w[l].push({
                'gtm.start': new Date().getTime(),
                event:'gtm.js'
              });
              var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),
              dl=l!='dataLayer'?'&l='+l:'';
              j.async=true;
              j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
              f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
          `}
        </Script>

        {/* Google Tag Manager fallback for browsers without JavaScript */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="Google Tag Manager"
          />
        </noscript>

        {/* Existing Google Ads tracking - retained from your original file */}
        <Script id="google-ads-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function () {
              window.dataLayer.push(arguments);
            };
            window.gtag('js', new Date());
            window.gtag('config', '${GOOGLE_ADS_ID}');

            (function (d, s, id) {
              var js = d.createElement(s);
              var firstScript = d.getElementsByTagName(s)[0];
              if (d.getElementById(id)) return;
              js.async = true;
              js.src = 'https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}';
              js.id = id;
              firstScript.parentNode.insertBefore(js, firstScript);
            })(document, 'script', 'google-ads-gtag');
          `}
        </Script>

        {children}
      </body>
    </html>
  );
}
