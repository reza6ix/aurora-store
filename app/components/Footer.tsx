import {Suspense} from 'react';
import {Await, NavLink, Link} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
}: FooterProps) {
  return (
    <Suspense>
      <Await resolve={footerPromise}>
        {(footer) => (
          <footer className="bg-navy text-gray-400 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
                {/* Brand column */}
                <div className="md:col-span-1">
                  <Link
                    to="/"
                    className="flex items-center gap-2 text-white font-bold text-lg mb-3"
                  >
                    <span className="text-shopify text-xl">✦</span>
                    <span>{header.shop.name}</span>
                  </Link>
                  <p className="text-sm leading-relaxed text-gray-500">
                    {header.shop.description ||
                      'Premium products delivered with care. Shop our curated collections.'}
                  </p>
                </div>

                {/* Shop Links */}
                <div>
                  <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                    Shop
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link
                        to="/collections"
                        className="hover:text-white transition-colors"
                      >
                        All Collections
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/collections/all"
                        className="hover:text-white transition-colors"
                      >
                        All Products
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/search"
                        className="hover:text-white transition-colors"
                      >
                        Search
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/cart"
                        className="hover:text-white transition-colors"
                      >
                        Cart
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Policies */}
                <div>
                  <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                    Policies
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {footer?.menu &&
                      header.shop.primaryDomain?.url &&
                      footer.menu.items.map((item) => {
                        if (!item.url) return null;
                        const url =
                          item.url.includes('myshopify.com') ||
                          item.url.includes(publicStoreDomain) ||
                          item.url.includes(header.shop.primaryDomain.url)
                            ? new URL(item.url).pathname
                            : item.url;
                        return (
                          <li key={item.id}>
                            <NavLink
                              prefetch="intent"
                              to={url}
                              className="hover:text-white transition-colors"
                            >
                              {item.title}
                            </NavLink>
                          </li>
                        );
                      })}
                    {!footer?.menu &&
                      FALLBACK_FOOTER_MENU.items.map((item) => (
                        <li key={item.id}>
                          <NavLink
                            prefetch="intent"
                            to={item.url}
                            className="hover:text-white transition-colors"
                          >
                            {item.title}
                          </NavLink>
                        </li>
                      ))}
                  </ul>
                </div>

                {/* Contact */}
                <div>
                  <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                    Contact
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <a
                        href="mailto:hello@aurora-store.com"
                        className="hover:text-white transition-colors"
                      >
                        hello@aurora-store.com
                      </a>
                    </li>
                    <li className="text-gray-500">
                      Mon–Fri, 9am–6pm EST
                    </li>
                  </ul>
                  <div className="flex gap-4 mt-6">
                    <a
                      href="#"
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Instagram"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </a>
                    <a
                      href="#"
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Twitter"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-600">
                <p>© {new Date().getFullYear()} {header.shop.name}. All rights reserved.</p>
                <p>Powered by Shopify Hydrogen</p>
              </div>
            </div>
          </footer>
        )}
      </Await>
    </Suspense>
  );
}

const FALLBACK_FOOTER_MENU = {
  id: 'fallback-footer',
  items: [
    {
      id: '1',
      title: 'Privacy Policy',
      url: '/policies/privacy-policy',
    },
    {
      id: '2',
      title: 'Refund Policy',
      url: '/policies/refund-policy',
    },
    {
      id: '3',
      title: 'Shipping Policy',
      url: '/policies/shipping-policy',
    },
    {
      id: '4',
      title: 'Terms of Service',
      url: '/policies/terms-of-service',
    },
  ],
};
