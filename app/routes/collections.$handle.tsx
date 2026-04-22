import {redirect, useLoaderData, Link, useSearchParams} from 'react-router';
import type {Route} from './+types/collections.$handle';
import {
  getPaginationVariables,
  Analytics,
  Image,
  Money,
} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import type {ProductItemFragment} from 'storefrontapi.generated';

export const meta: Route.MetaFunction = ({data}) => {
  const collection = data?.collection;
  return [
    {title: `Aurora Store | ${collection?.title ?? ''} Collection`},
    {
      name: 'description',
      content:
        collection?.description ??
        `Shop our ${collection?.title} collection.`,
    },
    {
      rel: 'canonical',
      href: `/collections/${collection?.handle}`,
    },
  ];
};

const SORT_OPTIONS = [
  {value: '', label: 'Featured'},
  {value: 'price-asc', label: 'Price: Low → High'},
  {value: 'price-desc', label: 'Price: High → Low'},
  {value: 'newest', label: 'Newest'},
  {value: 'best-selling', label: 'Best Selling'},
] as const;

function getSortKey(sort: string) {
  switch (sort) {
    case 'price-asc':
      return {sortKey: 'PRICE' as const, reverse: false};
    case 'price-desc':
      return {sortKey: 'PRICE' as const, reverse: true};
    case 'newest':
      return {sortKey: 'CREATED' as const, reverse: true};
    case 'best-selling':
      return {sortKey: 'BEST_SELLING' as const, reverse: false};
    default:
      return {sortKey: 'COLLECTION_DEFAULT' as const, reverse: false};
  }
}

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;
  const url = new URL(request.url);
  const sort = url.searchParams.get('sort') ?? '';
  const availability = url.searchParams.get('availability') ?? '';
  const minPrice = url.searchParams.get('minPrice') ?? '';
  const maxPrice = url.searchParams.get('maxPrice') ?? '';

  const {sortKey, reverse} = getSortKey(sort);

  const paginationVariables = getPaginationVariables(request, {pageBy: 12});

  if (!handle) {
    throw redirect('/collections');
  }

  // Build filters
  const filters: Array<Record<string, unknown>> = [];
  if (availability === 'available') {
    filters.push({available: true});
  } else if (availability === 'unavailable') {
    filters.push({available: false});
  }
  if (minPrice || maxPrice) {
    filters.push({
      price: {
        ...(minPrice ? {min: parseFloat(minPrice)} : {}),
        ...(maxPrice ? {max: parseFloat(maxPrice)} : {}),
      },
    });
  }

  const [{collection}] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {
        handle,
        sortKey,
        reverse,
        filters: filters.length > 0 ? filters : undefined,
        ...paginationVariables,
      },
    }),
  ]);

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {
    collection,
    activeSort: sort,
    activeAvailability: availability,
    activeMinPrice: minPrice,
    activeMaxPrice: maxPrice,
  };
}

function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Collection() {
  const {
    collection,
    activeSort,
    activeAvailability,
    activeMinPrice,
    activeMaxPrice,
  } = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  const products = collection.products;
  const total = products.nodes.length;

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    // Reset pagination when filters change
    next.delete('cursor');
    next.delete('direction');
    setSearchParams(next, {replace: true, preventScrollReset: false});
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-shopify transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            to="/collections"
            className="hover:text-shopify transition-colors"
          >
            Collections
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{collection.title}</span>
        </nav>
        <h1 className="text-3xl font-extrabold text-gray-900">
          {collection.title}
        </h1>
        {collection.description && (
          <p className="text-gray-500 mt-2 max-w-2xl">{collection.description}</p>
        )}
      </div>

      <div className="flex gap-8">
        {/* Filter Sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-24 space-y-8">
            {/* Availability */}
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider mb-3">
                Availability
              </h3>
              <div className="space-y-2">
                {[
                  {value: '', label: 'All'},
                  {value: 'available', label: 'In Stock'},
                  {value: 'unavailable', label: 'Out of Stock'},
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="availability"
                      value={opt.value}
                      checked={activeAvailability === opt.value}
                      onChange={() => updateParam('availability', opt.value)}
                      className="accent-shopify"
                    />
                    <span className="text-sm text-gray-700">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider mb-3">
                Price Range
              </h3>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  defaultValue={activeMinPrice}
                  onBlur={(e) => updateParam('minPrice', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-shopify"
                />
                <span className="text-gray-400 text-sm">–</span>
                <input
                  type="number"
                  placeholder="Max"
                  defaultValue={activeMaxPrice}
                  onBlur={(e) => updateParam('maxPrice', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-shopify"
                />
              </div>
            </div>

            {/* Clear filters */}
            {(activeAvailability || activeMinPrice || activeMaxPrice) && (
              <button
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('availability');
                  next.delete('minPrice');
                  next.delete('maxPrice');
                  setSearchParams(next, {replace: true});
                }}
                className="text-sm text-red-500 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </aside>

        {/* Main grid */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-900">{total}</span>{' '}
              products
            </p>
            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-shopify bg-white"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <PaginatedResourceSection<ProductItemFragment>
            connection={products}
            resourcesClassName="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {({node: product, index}) => (
              <CollectionProductCard
                key={product.id}
                product={product}
                loading={index < 6 ? 'eager' : undefined}
              />
            )}
          </PaginatedResourceSection>
        </div>
      </div>

      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </div>
  );
}

function CollectionProductCard({
  product,
  loading,
}: {
  product: ProductItemFragment;
  loading?: 'eager' | 'lazy';
}) {
  return (
    <Link
      to={`/products/${product.handle}`}
      prefetch="intent"
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
    >
      <div className="aspect-square overflow-hidden bg-gray-50">
        {product.featuredImage ? (
          <Image
            data={product.featuredImage}
            aspectRatio="1/1"
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
            loading={loading}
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
        <h3 className="font-semibold text-gray-900 text-sm mb-2 group-hover:text-shopify transition-colors line-clamp-2">
          {product.title}
        </h3>
        <div className="flex items-center gap-2">
          <Money
            data={product.priceRange.minVariantPrice}
            className="text-sm font-bold text-gray-900"
          />
          {product.priceRange.maxVariantPrice.amount !==
            product.priceRange.minVariantPrice.amount && (
            <span className="text-xs text-gray-400">
              –{' '}
              <Money
                as="span"
                data={product.priceRange.maxVariantPrice}
              />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
    availableForSale
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
    variants(first: 1) {
      nodes {
        id
        availableForSale
        price {
          amount
          currencyCode
        }
        compareAtPrice {
          amount
          currencyCode
        }
      }
    }
  }
` as const;

const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image {
        id
        url
        altText
        width
        height
      }
      products(
        first: $first
        last: $last
        before: $startCursor
        after: $endCursor
        sortKey: $sortKey
        reverse: $reverse
        filters: $filters
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
` as const;
