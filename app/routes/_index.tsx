import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/_index';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  FeaturedCollectionsQuery,
  HomepageProductsQuery,
} from 'storefrontapi.generated';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'Aurora Store | Premium Shopify Storefront'},
    {
      name: 'description',
      content:
        'Shop our curated collections of premium products. Fast shipping, easy returns.',
    },
    {property: 'og:title', content: 'Aurora Store'},
    {
      property: 'og:description',
      content: 'Shop our curated collections of premium products.',
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context}: Route.LoaderArgs) {
  const {collections} = await context.storefront.query(
    FEATURED_COLLECTIONS_QUERY,
  );
  return {featuredCollections: collections.nodes};
}

function loadDeferredData({context}: Route.LoaderArgs) {
  const featuredProducts = context.storefront
    .query(HOMEPAGE_PRODUCTS_QUERY)
    .catch((error: Error) => {
      console.error(error);
      return null;
    });
  return {featuredProducts};
}

export default function Homepage() {
  const {featuredCollections, featuredProducts} =
    useLoaderData<typeof loader>();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <HeroSection />

      {/* Featured Collections */}
      <FeaturedCollections collections={featuredCollections} />

      {/* Featured Products */}
      <Suspense fallback={<ProductsSkeleton />}>
        <Await resolve={featuredProducts}>
          {(data) =>
            data ? <FeaturedProducts products={data.products.nodes} /> : null
          }
        </Await>
      </Suspense>

      {/* Value Props */}
      <ValueProps />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative bg-navy overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy-light to-navy-dark opacity-90" />
      {/* Decorative circles */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-shopify/10 rounded-full translate-x-1/2 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/4 translate-y-1/4" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36 flex flex-col items-center text-center">
        <span className="inline-block bg-shopify/20 text-shopify text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-6">
          New Arrivals 2024
        </span>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6 max-w-3xl">
          Discover Products{' '}
          <span className="text-shopify">You&apos;ll Love</span>
        </h1>
        <p className="text-gray-300 text-lg sm:text-xl max-w-xl mb-10">
          Curated collections, premium quality, and fast delivery. Shop with
          confidence from our hand-picked selection.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/collections/all"
            prefetch="intent"
            className="bg-shopify hover:bg-shopify-dark text-white font-bold px-8 py-4 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg shadow-shopify/25"
          >
            Shop All Products
          </Link>
          <Link
            to="/collections"
            prefetch="intent"
            className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20"
          >
            Browse Collections
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeaturedCollections({
  collections,
}: {
  collections: FeaturedCollectionsQuery['collections']['nodes'];
}) {
  if (!collections || collections.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-shopify text-sm font-bold uppercase tracking-widest mb-1">
            Categories
          </p>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Shop by Collection
          </h2>
        </div>
        <Link
          to="/collections"
          prefetch="intent"
          className="text-sm font-semibold text-shopify hover:underline hidden sm:block"
        >
          View all →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.slice(0, 3).map((collection) => (
          <Link
            key={collection.id}
            to={`/collections/${collection.handle}`}
            prefetch="intent"
            className="group relative rounded-2xl overflow-hidden bg-gray-100 aspect-video hover:shadow-xl transition-all duration-300"
          >
            {collection.image ? (
              <Image
                data={collection.image}
                aspectRatio="16/9"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-navy to-navy-light" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h3 className="text-white font-bold text-xl mb-1">
                {collection.title}
              </h3>
              <span className="text-shopify text-sm font-semibold group-hover:text-white transition-colors">
                Shop now →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function FeaturedProducts({
  products,
}: {
  products: HomepageProductsQuery['products']['nodes'];
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-shopify text-sm font-bold uppercase tracking-widest mb-1">
              Featured
            </p>
            <h2 className="text-3xl font-extrabold text-gray-900">
              Popular Products
            </h2>
          </div>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="text-sm font-semibold text-shopify hover:underline hidden sm:block"
          >
            View all →
          </Link>
        </div>

        {/* Horizontal scroll on mobile, 4-col grid on desktop */}
        <div className="flex gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible snap-x snap-mandatory md:snap-none">
          {products.map((product) => {
            const price = product.priceRange.minVariantPrice;
            return (
              <Link
                key={product.id}
                to={`/products/${product.handle}`}
                prefetch="intent"
                className="group flex-shrink-0 w-64 md:w-auto bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 snap-start"
              >
                <div className="aspect-square overflow-hidden bg-gray-50">
                  {product.featuredImage ? (
                    <Image
                      data={product.featuredImage}
                      aspectRatio="1/1"
                      sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 256px"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                      <svg
                        className="w-12 h-12 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"
                        />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 text-sm truncate mb-1 group-hover:text-shopify transition-colors">
                    {product.title}
                  </h3>
                  <Money
                    data={price}
                    className="text-sm font-bold text-shopify"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductsSkeleton() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="skeleton h-8 w-48 mb-8 rounded" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden">
              <div className="skeleton aspect-square" />
              <div className="p-4 space-y-2">
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-4 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ValueProps() {
  const props = [
    {
      icon: '🚀',
      title: 'Fast Shipping',
      desc: 'Free shipping on orders over $50. Delivered in 2-5 business days.',
    },
    {
      icon: '↩️',
      title: 'Easy Returns',
      desc: '30-day hassle-free returns. No questions asked.',
    },
    {
      icon: '🔒',
      title: 'Secure Checkout',
      desc: 'Your payment info is always protected by Shopify.',
    },
    {
      icon: '💬',
      title: '24/7 Support',
      desc: 'Our team is here to help anytime you need us.',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {props.map((p) => (
          <div key={p.title} className="text-center">
            <span className="text-4xl mb-3 block">{p.icon}</span>
            <h3 className="font-bold text-gray-900 text-sm mb-1">{p.title}</h3>
            <p className="text-gray-500 text-xs leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const FEATURED_COLLECTIONS_QUERY = `#graphql
  fragment FeaturedCollection on Collection {
    id
    title
    handle
    description
    image {
      id
      url
      altText
      width
      height
    }
  }
  query FeaturedCollections(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collections(first: 3, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...FeaturedCollection
      }
    }
  }
` as const;

const HOMEPAGE_PRODUCTS_QUERY = `#graphql
  fragment HomepageProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
  }
  query HomepageProducts(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    products(first: 8, sortKey: BEST_SELLING) {
      nodes {
        ...HomepageProduct
      }
    }
  }
` as const;
