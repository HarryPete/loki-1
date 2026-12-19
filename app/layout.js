import { Poppins } from "next/font/google";
import "./globals.css";
import SessionWrapper from "./SessionWrappper";
import { Toaster } from "sonner";
import ReduxProvider from "./ReduxProvider";
import { ThemeProvider } from "@/app/components/fints/ThemeProvider";


export const metadata = 
{
  title: "FINTS AML - FinCrime Trusted Source AML",
  description: "Fastrack your CAMS & CGSS journey today",
  icons: {
    icon: [
      //! Android Icons
      { rel: "icon", type: "image/png", sizes: "36x36", url: "/favicon/android-icon-36x36.png", },
      { rel: "icon", type: "image/png", sizes: "48x48", url: "/favicon/android-icon-48x48.png", },
      { rel: "icon", type: "image/png", sizes: "72x72", url: "/favicon/android-icon-72x72.png", },
      { rel: "icon", type: "image/png", sizes: "96x96", url: "/favicon/android-icon-96x96.png", },
      { rel: "icon", type: "image/png", sizes: "144x144", url: "/favicon/android-icon-144x144.png", },
      { rel: "icon", type: "image/png", sizes: "192x192", url: "/favicon/android-icon-192x192.png", },
      { rel: "icon", type: "image/png", sizes: "512x512", url: "/favicon/android-icon-512x512.png", },

      //! Apple Icons
      { rel: "apple-touch-icon", type: "image/ico", url: "/favicon/apple-icon.png", },
      { rel: "apple-touch-icon", sizes: "57x57", url: "/favicon/apple-icon-57x57.png", },
      { rel: "apple-touch-icon", sizes: "60x60", url: "/favicon/apple-icon-60x60.png", },
      { rel: "apple-touch-icon", sizes: "72x72", url: "/favicon/apple-icon-72x72.png", },
      { rel: "apple-touch-icon", sizes: "76x76", url: "/favicon/apple-icon-76x76.png", },
      { rel: "apple-touch-icon", sizes: "114x114", url: "/favicon/apple-icon-114x114.png", },
      { rel: "apple-touch-icon", sizes: "120x120", url: "/favicon/apple-icon-120x120.png", },
      { rel: "apple-touch-icon", sizes: "144x144", url: "/favicon/apple-icon-144x144.png", },
      { rel: "apple-touch-icon", sizes: "152x152", url: "/favicon/apple-icon-152x152.png", },
      { rel: "apple-touch-icon", sizes: "180x180", url: "/favicon/apple-icon-180x180.png", },

      //! Favion Icons
      { rel: "icon", type: "image/ico", url: "/favicon/favicon.ico", },
      { rel: "icon", type: "image/png", sizes: "16x16", url: "/favicon/favicon-16x16.png", },
      { rel: "icon", type: "image/png", sizes: "32x32", url: "/favicon/favicon-32x32.png", },
      { rel: "icon", type: "image/png", sizes: "96x96", url: "/favicon/favicon-96x96.png", },
    ],

    //! Other Icons
    other: [{ rel: 'apple-touch-icon-precomposed', url: '/favicon/apple-icon-precomposed.png', },],
  },
  manifest: '/favicon/manifest.json',
};


const poppins = Poppins({
  subsets: ['latin'], // Add subsets as per your need
  weight: ['400', '600', '700'], // Specify font weights
  variable: '--font-poppins', // Optional: Define a CSS variable
});


export default async function RootLayout({ children }) 
{

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="keywords" content="Fints AML, CAMS, CGSS, AML, Compliance"/>
        <meta property="og:title" content="FINTS AML - FinCrime Trusted Source AML"/>
        <meta property="og:description" content="FINTS AML offers  high-quality materials, live interactive classes and practice sessions, all crafted by industry expert to clear CAMS & CGSS. Explore our resources and insights to combat financial crime effectively."/>
        <meta property="og:image" content="fintsAML"/>
      </head>
      <SessionWrapper>
          <ReduxProvider>
          <ThemeProvider>
          <body className={poppins.className}>
            <script
              dangerouslySetInnerHTML={{
                __html: `(function(){var t=localStorage.getItem('fints-theme');if(t!=='light'){document.documentElement.classList.add('dark');}})()`,
              }}
            />
            {children}
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        background: 'hsl(var(--card))',
                        color: 'hsl(var(--foreground))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '14px',
                        fontSize: '13px',
                        padding: '12px 16px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                    },
                }}
            />
          </body>
          </ThemeProvider>
          </ReduxProvider>
      </SessionWrapper>
    </html>
  );
}

