import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/products.$handle';
import {Suspense} from 'react';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
  Money,
  CartForm,
  Image,
} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {ProductGallery} from '~/components/ProductGallery';

export const meta: Route.MetaFunction = ({data}) => {
  const product = data?.product;
  return [
    {title: `Aurora Store | ${product?.title ?? 'Product'}`},
    {
      name: 'description',
      content: product?.description ?? '',
    },
    {property: 'og:title', content: product?.title ?? ''},
    {
      property: 'og:image',
      content: product?.featuredImage?.url ?? '',
    },
    {
      rel: 'canonical',
      href: `/products/${product?.handle}`,
    },
    // JSON-LD
    ...(product
      ? [
          {
            'script:ld+json': JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: product.title,
              description: product.description,
              image: product.featuredImage?.url,
              offers: {
                '@type': 'Offer',
                price: product.priceRange?.minVariantPrice?.amount,
                priceCurrency: product.priceRange?.minVariantPrice?.currencyCode,
              },
            }),
          },
        ]
      : []),
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {product};
}

function loadDeferredData({context, params}: Route.LoaderArgs) {
  const {handle} = params;
  const relatedProducts = context.storefront
    .query(RELATED_PRODUCTS_QUERY, {
      variables: {handle: handle ?? ''},
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });
  return {relatedProducts};
}

export default function Product() {
  const {product, relatedProducts} = useLoaderData<typeof loader>();

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml, vendor} = product;
  const collectionHandle = product.collections?.nodes?.[0]?.handle;
  const collectionTitle = product.collections?.nodes?.[0]?.title;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link to="/" className="hover:text-shopify transition-colors">
          Home
        </Link>
        <span>/</span>
        {collectionHandle && collectionTitle ? (
          <>
            <Link
              to={`/collections/${collectionHandle}`}
              className="hover:text-shopify transition-colors"
            >
              {collectionTitle}
            </Link>
            <span>/</span>
          </>
        ) : (
          <>
            <Link
              to="/collections/all"
              className="hover:text-shopify transition-colors"
            >
              Products
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-900 font-medium truncate max-w-xs">
          {title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* Left: Gallery */}
        <div>
          <ProductGallery
            images={product.images}
            selectedImage={selectedVariant?.image ?? undefined}
          />
        </div>

        {/* Right: Product Info */}
        <div className="lg:sticky lg:top-24 self-start">
          {vendor && (
            <p className="text-shopify text-sm font-semibold uppercase tracking-widest mb-2">
              {vendor}
            </p>
          )}
          <h1 className="text-3xl font-extrabold text-gray-900 mb-4">{title}</h1>

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <Money
              data={selectedVariant.price}
              className="text-2xl font-bold text-gray-900"
            />
            {selectedVariant.compareAtPrice && (
              <>
                <Money
                  data={selectedVariant.compareAtPrice}
                  className="text-lg text-gray-400 line-through"
                />
                <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  SALE
                </span>
              </>
            )}
          </div>

          {/* Availability */}
          <div className="flex items-center gap-2 mb-6">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                selectedVariant.availableForSale ? 'bg-green-500' : 'bg-red-400'
              }`}
            />
            <span className="text-sm text-gray-600">
              {selectedVariant.availableForSale ? 'In stock' : 'Out of stock'}
            </span>
          </div>

          {/* Variant Options */}
          {productOptions.map((option) => (
            <div key={option.name} className="mb-6">
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                {option.name}:{' '}
                <span className="font-normal text-gray-600">
                  {selectedVariant.selectedOptions.find(
                    (o) => o.name === option.name,
                  )?.value}
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {option.optionValues.map((value) => {
                  const isSelected = selectedVariant.selectedOptions.some(
                    (o) => o.name === option.name && o.value === value.name,
                  );
                  const isAvailable =
                    value.firstSelectableVariant?.availableForSale ?? false;
                  const searchParams = new URLSearchParams(
                    selectedVariant.selectedOptions
                      .map((o) =>
                        o.name === option.name
                          ? [o.name, value.name]
                          : [o.name, o.value],
                      )
                      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
                      .join('&'),
                  );
                  const swatchColor = value.swatch?.color;

                  return swatchColor ? (
                    <Link
                      key={value.name}
                      to={`?${searchParams}`}
                      replace
                      preventScrollReset
                      className={`w-10 h-10 rounded-full border-2 transition-all ${
                        isSelected
                          ? 'border-shopify scale-110 shadow-md'
                          : 'border-gray-200 hover:border-gray-400'
                      } ${!isAvailable ? 'opacity-40 cursor-not-allowed' : ''}`}
                      style={{backgroundColor: swatchColor}}
                      title={value.name}
                      aria-label={`${option.name}: ${value.name}`}
                    />
                  ) : (
                    <Link
                      key={value.name}
                      to={`?${searchParams}`}
                      replace
                      preventScrollReset
                      className={`px-4 py-2 text-sm font-medium rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-navy bg-navy text-white'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-navy'
                      } ${!isAvailable ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                    >
                      {value.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Add to Cart */}
          <div className="space-y-3 mt-8">
            {selectedVariant.availableForSale ? (
              <CartForm
                route="/cart"
                action={CartForm.ACTIONS.LinesAdd}
                inputs={{
                  lines: [
                    {
                      merchandiseId: selectedVariant.id,
                      quantity: 1,
                    },
                  ],
                }}
              >
                <button
                  type="submit"
                  className="w-full bg-shopify hover:bg-shopify-dark text-white font-bold py-4 rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-shopify/20 text-lg"
                >
                  Add to Cart
                </button>
              </CartForm>
            ) : (
              <button
                disabled
                className="w-full bg-gray-200 text-gray-500 font-bold py-4 rounded-xl cursor-not-allowed text-lg"
              >
                Sold Out
              </button>
            )}
            <a
              href={`https://${product.collections?.nodes?.[0]?.handle ? '' : ''}checkout`}
              className="block w-full bg-navy hover:bg-navy-dark text-white font-bold py-4 rounded-xl transition-colors text-center text-lg"
            >
              Buy Now
            </a>
          </div>

          {/* Description */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h2 className="font-bold text-gray-900 mb-3">Description</h2>
            <div
              className="prose prose-sm text-gray-600 max-w-none"
              dangerouslySetInnerHTML={{__html: descriptionHtml}}
            />
          </div>
        </div>
      </div>

      {/* Related Products */}
      <Suspense
        fallback={
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden">
                <div className="skeleton aspect-square" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton h-4 w-1/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <Await resolve={relatedProducts}>
          {(data) =>
            data?.productRecommendations &&
            data.productRecommendations.length > 0 ? (
              <section>
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6">
                  You May Also Like
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {data.productRecommendations.slice(0, 4).map((related) => (
                    <Link
                      key={related.id}
                      to={`/products/${related.handle}`}
                      prefetch="intent"
                      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="aspect-square bg-gray-50 overflow-hidden">
                        {related.featuredImage ? (
                          <Image
                            data={related.featuredImage}
                            aspectRatio="1/1"
                            sizes="25vw"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-100" />
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-shopify transition-colors">
                          {related.title}
                        </p>
                        <Money
                          data={related.priceRange.minVariantPrice}
                          className="text-sm font-bold text-shopify mt-1"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null
          }
        </Await>
      </Suspense>

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    featuredImage {
      id
      url
      altText
      width
      height
    }
    images(first: 10) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
      maxVariantPrice {
        amount
        currencyCode
      }
    }
    collections(first: 1) {
      nodes {
        handle
        title
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants(selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

export const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;

const RELATED_PRODUCTS_QUERY = `#graphql
  query RelatedProducts(
    $country: CountryCode
    $language: LanguageCode
    $handle: String!
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productHandle: $handle) {
      id
      title
      handle
      featuredImage {
        id
        url
        altText
        width
        height
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
  }
` as const;
