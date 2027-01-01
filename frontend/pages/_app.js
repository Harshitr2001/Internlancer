import { ToastContainer } from "react-toastify";
import { SessionProvider } from "@/context/session";
import "@/styles/globals.css";

export default function App({ Component, pageProps }) {
  return (
    <SessionProvider>
      <Component {...pageProps} />
      <ToastContainer position="bottom-right" />
    </SessionProvider>
  );
}
