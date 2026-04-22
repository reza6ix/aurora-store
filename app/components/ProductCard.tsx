import {Link} from 'react-router';
import {Image, Money, CartForm} from '@shopify/hydrogen';
import type {ProductItemFragment} from 'storefrontapi.generated';

interface ProductCardProps {
  product: ProductItemFragment;
  loading?: 'eager' | 'lazy';
}

export function ProductCard({product, loading}: ProductCardProps) {
  const variant = product.variants?.nodes?.[0];
  const price = product.priceRange.minVariantPrice;
  const compareAtPrice = product.priceRange.maxVariantPrice;
  const isOnSale =
    variant?.compareAtPrice &&
    parseFloat(variant.compareAtPrice.amount) >
      parseFloat(variant.price?.amount || '0');

  return (
    <div className="group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
      {/* Product Image */}
      <Link
        prefetch="intent"
        to={`/products/${product.handle}`}
        className="block aspect-square overflow-hidden bg-gray-50"
      >
        {product.featuredImage ? (
          <Image
            data={product.featuredImage}
            aspectRatio="1/1"
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            loading={loading}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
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
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
        {isOnSale && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            SALE
          </span>
        )}
        {variant && !variant.availableForSale && (
          <span className="absolute top-3 right-3 bg-gray-900/70 text-white text-xs font-medium px-2 py-1 rounded-full">
            Sold out
          </span>
        )}
      </Link>

      {/* Product Info */}
      <div className="p-4">
        <Link prefetch="intent" to={`/products/${product.handle}`}>
          <h3 className="text-sm font-semibold text-gray-900 hover:text-shopify transition-colors line-clamp-2 mb-1">
            {product.title}
          </h3>
        </Link>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <Money
              data={price}
              className="text-sm font-bold text-gray-900"
            />
            {isOnSale && variant?.compareAtPrice && (
              <Money
                data={variant.compareAtPrice}
                className="text-xs text-gray-400 line-through"
              />
            )}
          </div>
        </div>

        {/* Quick Add to Cart */}
        {variant && variant.availableForSale && (
          <CartForm
            route="/cart"
            action={CartForm.ACTIONS.LinesAdd}
            inputs={{
              lines: [
                {
                  merchandiseId: variant.id,
                  quantity: 1,
                },
              ],
            }}
          >
            <button
              type="submit"
              className="mt-3 w-full bg-navy text-white text-xs font-semibold py-2 px-4 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-shopify focus:outline-none focus:ring-2 focus:ring-shopify focus:ring-offset-2"
            >
              Add to Cart
            </button>
          </CartForm>
        )}
        {variant && !variant.availableForSale && (
          <button
            disabled
            className="mt-3 w-full bg-gray-200 text-gray-400 text-xs font-semibold py-2 px-4 rounded-lg cursor-not-allowed opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            Sold Out
          </button>
        )}
      </div>
    </div>
  );
}
