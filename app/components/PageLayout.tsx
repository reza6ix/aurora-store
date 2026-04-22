import {Await} from 'react-router';
import {Suspense} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside, useAside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header} from '~/components/Header';
import {CartDrawer} from '~/components/CartDrawer';
import {SearchBar} from '~/components/SearchBar';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <CartAside cart={cart} />
      <SearchAside />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main className="min-h-screen">{children}</main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="Your Cart">
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-shopify border-t-transparent" />
          </div>
        }
      >
        <Await resolve={cart}>
          {(cartData) => <CartDrawerInner cart={cartData} />}
        </Await>
      </Suspense>
    </Aside>
  );
}

function CartDrawerInner({cart}: {cart: CartApiQueryFragment | null}) {
  const {close} = useAside();
  return <CartDrawer cart={cart} onClose={close} />;
}

function SearchAside() {
  return (
    <Aside type="search" heading="Search">
      <SearchBarInner />
    </Aside>
  );
}

function SearchBarInner() {
  const {close} = useAside();
  return <SearchBar onClose={close} />;
}
