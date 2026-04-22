import {Suspense, useState} from 'react';
import {Await, NavLink, useAsyncValue, Link} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {SearchBar} from '~/components/SearchBar';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const {shop, menu} = header;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-navy shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink
            prefetch="intent"
            to="/"
            className="flex items-center gap-2 text-white font-bold text-xl tracking-tight hover:opacity-90 transition-opacity"
            end
          >
            <span className="text-shopify text-2xl">✦</span>
            <span>{shop.name}</span>
          </NavLink>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 ml-10">
            {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
              if (!item.url) return null;
              const url =
                item.url.includes('myshopify.com') ||
                item.url.includes(publicStoreDomain)
                  ? new URL(item.url).pathname
                  : item.url;
              return (
                <NavLink
                  key={item.id}
                  prefetch="intent"
                  to={url}
                  className={({isActive}) =>
                    `text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'text-shopify'
                        : 'text-gray-300 hover:text-white'
                    }`
                  }
                >
                  {item.title}
                </NavLink>
              );
            })}
          </nav>

          {/* Right-side CTAs */}
          <div className="flex items-center gap-4 ml-auto">
            <SearchToggle />
            <NavLink
              prefetch="intent"
              to="/account"
              className="hidden sm:flex items-center text-gray-300 hover:text-white text-sm transition-colors"
            >
              <Suspense fallback={<span>Sign in</span>}>
                <Await resolve={isLoggedIn} errorElement={<span>Sign in</span>}>
                  {(loggedIn) => (loggedIn ? 'Account' : 'Sign in')}
                </Await>
              </Suspense>
            </NavLink>
            <CartToggle cart={cart} />
            {/* Mobile menu toggle */}
            <button
              className="md:hidden text-gray-300 hover:text-white p-1"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden bg-navy-light border-t border-white/10 px-4 py-3 space-y-2">
          {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
            if (!item.url) return null;
            const url =
              item.url.includes('myshopify.com') ||
              item.url.includes(publicStoreDomain)
                ? new URL(item.url).pathname
                : item.url;
            return (
              <NavLink
                key={item.id}
                prefetch="intent"
                to={url}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-gray-300 hover:text-white text-sm font-medium"
              >
                {item.title}
              </NavLink>
            );
          })}
          <Link
            to="/account"
            className="block py-2 text-gray-300 hover:text-white text-sm font-medium"
            onClick={() => setMobileOpen(false)}
          >
            Account
          </Link>
          <Link
            to="/cart"
            className="block py-2 text-gray-300 hover:text-white text-sm font-medium"
            onClick={() => setMobileOpen(false)}
          >
            Cart
          </Link>
        </div>
      )}
    </header>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button
      className="text-gray-300 hover:text-white transition-colors p-1"
      onClick={() => open('search')}
      aria-label="Open search"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    </button>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <button
      className="relative text-gray-300 hover:text-white transition-colors p-1"
      onClick={() => {
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
      aria-label={`Open cart, ${count} items`}
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-shopify text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'fallback-menu',
  items: [
    {
      id: '1',
      resourceId: null,
      tags: [],
      title: 'Collections',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: '2',
      resourceId: null,
      tags: [],
      title: 'Products',
      type: 'HTTP',
      url: '/collections/all',
      items: [],
    },
    {
      id: '3',
      resourceId: null,
      tags: [],
      title: 'Search',
      type: 'HTTP',
      url: '/search',
      items: [],
    },
  ],
};
