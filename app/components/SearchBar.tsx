import {useRef, useEffect} from 'react';
import {useFetcher, useNavigate} from 'react-router';
import type {PredictiveSearchReturn} from '~/lib/search';
import {Image} from '@shopify/hydrogen';
import {Link} from 'react-router';

interface SearchBarProps {
  onClose?: () => void;
}

export function SearchBar({onClose}: SearchBarProps) {
  const fetcher = useFetcher<PredictiveSearchReturn>();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value;
    if (q.length < 2) return;
    fetcher.submit(
      {q, predictive: '1'},
      {method: 'GET', action: '/search'},
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = inputRef.current?.value;
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
      onClose?.();
    }
  }

  const results =
    fetcher.data?.type === 'predictive' ? fetcher.data.result : null;

  return (
    <div className="flex flex-col h-full">
      <form onSubmit={handleSubmit} className="p-4 border-b border-gray-200">
        <div className="relative">
          <input
            ref={inputRef}
            type="search"
            name="q"
            placeholder="Search products..."
            onChange={handleInput}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify focus:border-transparent"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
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
        </div>
      </form>

      <div className="flex-1 overflow-y-auto p-4">
        {fetcher.state === 'loading' && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="skeleton w-12 h-12 rounded flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {results?.items?.products && results.items.products.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Products
            </p>
            <div className="space-y-3">
              {results.items.products.map((product) => {
                const variant = product.selectedOrFirstAvailableVariant;
                return (
                  <Link
                    key={product.id}
                    to={`/products/${product.handle}${product.trackingParameters ? `?${product.trackingParameters}` : ''}`}
                    onClick={onClose}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    {variant?.image && (
                      <Image
                        data={variant.image}
                        width={48}
                        height={48}
                        className="w-12 h-12 object-cover rounded flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {product.title}
                      </p>
                      {variant?.price && (
                        <p className="text-sm text-shopify font-semibold">
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: variant.price.currencyCode,
                          }).format(parseFloat(variant.price.amount))}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {results && results.total === 0 && (
          <p className="text-center text-gray-500 py-8 text-sm">
            No results found. Try a different search.
          </p>
        )}

        {!results && fetcher.state !== 'loading' && (
          <div className="text-center py-8 text-gray-400">
            <svg
              className="w-12 h-12 mx-auto mb-3 opacity-30"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <p className="text-sm">Start typing to search</p>
          </div>
        )}
      </div>
    </div>
  );
}
