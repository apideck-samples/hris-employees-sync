import type { AppProps } from 'next/app'
import { ToastProvider } from '@apideck/components'
import { SessionProvider } from 'hooks/useSession'
import 'styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ToastProvider>
      <SessionProvider>
        <Component {...pageProps} />
      </SessionProvider>
    </ToastProvider>
  )
}
