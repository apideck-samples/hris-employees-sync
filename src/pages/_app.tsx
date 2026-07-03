import type { AppProps } from 'next/app'
import Head from 'next/head'
import { ToastProvider } from '@apideck/components'
import { SessionProvider } from 'hooks/useSession'
import Analytics from 'components/analytics/Analytics'
import 'styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Analytics source="sample:hris-employees-sync">
      <Head>
        <title>HRIS Employees Sync · Apideck Sample</title>
        <meta
          name="description"
          content="Open-source Apideck HRIS sample: sync employees across providers, onboard via MCP, listen to lifecycle webhooks."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" type="image/x-icon" />
        <link rel="icon" type="image/png" sizes="192x192" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#0b0d22" />
        <meta property="og:title" content="HRIS Employees Sync · Apideck Sample" />
        <meta
          property="og:description"
          content="Sync employees across any HRIS with one unified API."
        />
        <meta property="og:image" content="/apple-touch-icon.png" />
      </Head>
      <ToastProvider>
        <SessionProvider>
          <Component {...pageProps} />
        </SessionProvider>
      </ToastProvider>
    </Analytics>
  )
}
