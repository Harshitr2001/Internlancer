import Head from "next/head";
import Header from "./Header";

export default function Layout({ title, narrow = false, children }) {
  const fullTitle = title ? `${title} | Internlancer` : "Internlancer";
  return (
    <>
      <Head>
        <title>{fullTitle}</title>
        <meta name="description" content="Find jobs and internships, or post your own." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content" className={narrow ? "container container--narrow" : "container"}>
        {children}
      </main>
    </>
  );
}
