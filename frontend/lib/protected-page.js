import { backend } from "./backend";
import { readToken } from "./session";

/**
 * Build getServerSideProps for a page that needs a login.
 * `load` receives the page context and the token, and returns the page's props.
 */
export function protectedPage(load) {
  return async function getServerSideProps(context) {
    const token = readToken(context.req);
    const loginPage = {
      redirect: {
        destination: `/auth/login?next=${encodeURIComponent(context.resolvedUrl)}`,
        permanent: false,
      },
    };
    if (!token) return loginPage;

    try {
      const user = await backend("/me", { token });
      const props = load ? await load(context, token) : {};
      return props ? { props: { user, ...props } } : { notFound: true };
    } catch (error) {
      if (error.status === 401) return loginPage;
      if (error.status === 404) return { notFound: true };
      throw error;
    }
  };
}
