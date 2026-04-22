import {Link} from 'react-router';
import {CartForm, Image, Money} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

interface CartDrawerProps {
  cart: CartApiQueryFragment | null;
  onClose: () => void;
}

export function CartDrawer({cart, onClose}: CartDrawerProps) {
  const lines = cart?.lines?.nodes ?? [];
  const isEmpty = lines.length === 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-navy">
        <h2 className="text-lg font-bold text-white">
          Your Cart{' '}
          {cart?.totalQuantity && cart.totalQuantity > 0 ? (
            <span className="text-shopify">({cart.totalQuantity})</span>
          ) : null}
        </h2>
        <button
          onClick={onClose}
          className="text-gray-300 hover:text-white transition-colors p-1"
          aria-label="Close cart"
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Cart items */}
      <div className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full px-8 text-center">
            <svg
              className="w-16 h-16 text-gray-200 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <p className="text-gray-500 font-medium mb-1">Your cart is empty</p>
            <p className="text-gray-400 text-sm mb-6">
              Looks like you haven&apos;t added anything yet.
            </p>
            <button
              onClick={onClose}
              className="bg-shopify text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-shopify-dark transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {lines.map((line) => {
              if (line.__typename !== 'CartLine') return null;
              const variant = line.merchandise;
              if (variant.__typename !== 'ProductVariant') return null;

              return (
                <li key={line.id} className="p-4">
                  <div className="flex gap-3">
                    {/* Image */}
                    <Link
                      to={`/products/${variant.product.handle}`}
                      onClick={onClose}
                      className="flex-shrink-0"
                    >
                      {variant.image && (
                        <Image
                          data={variant.image}
                          width={72}
                          height={72}
                          className="w-18 h-18 rounded-lg object-cover border border-gray-100"
                        />
                      )}
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${variant.product.handle}`}
                        onClick={onClose}
                        className="font-medium text-sm text-gray-900 hover:text-shopify transition-colors line-clamp-2"
                      >
                        {variant.product.title}
                      </Link>
                      {variant.selectedOptions.map((opt) => (
                        <p key={opt.name} className="text-xs text-gray-500 mt-0.5">
                          {opt.name}: {opt.value}
                        </p>
                      ))}
                      <div className="flex items-center justify-between mt-2">
                        <QuantityStepper line={line} />
                        <Money
                          data={line.cost.totalAmount}
                          className="text-sm font-bold text-gray-900"
                        />
                      </div>
                    </div>

                    {/* Remove */}
                    <CartForm
                      route="/cart"
                      action={CartForm.ACTIONS.LinesRemove}
                      inputs={{lineIds: [line.id]}}
                    >
                      <button
                        type="submit"
                        className="text-gray-300 hover:text-red-500 transition-colors p-1 flex-shrink-0"
                        aria-label="Remove item"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </CartForm>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer with totals + checkout */}
      {!isEmpty && cart && (
        <div className="border-t border-gray-200 p-5 space-y-3 bg-gray-50">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <Money data={cart.cost.subtotalAmount} className="font-semibold" />
          </div>
          {cart.cost.totalTaxAmount && (
            <div className="flex justify-between text-sm text-gray-500">
              <span>Tax</span>
              <Money data={cart.cost.totalTaxAmount} />
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
            <span>Total</span>
            <Money data={cart.cost.totalAmount} />
          </div>
          <a
            href={cart.checkoutUrl}
            className="block w-full bg-shopify hover:bg-shopify-dark text-white text-center py-3 rounded-xl font-bold transition-colors mt-2"
          >
            Checkout →
          </a>
          <button
            onClick={onClose}
            className="block w-full text-center text-sm text-gray-500 hover:text-gray-700 py-1 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      )}
    </div>
  );
}

function QuantityStepper({
  line,
}: {
  line: {id: string; quantity: number};
}) {
  return (
    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
      <CartForm
        route="/cart"
        action={CartForm.ACTIONS.LinesUpdate}
        inputs={{
          lines: [{id: line.id, quantity: Math.max(0, line.quantity - 1)}],
        }}
      >
        <button
          type="submit"
          className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors text-sm font-bold"
          aria-label="Decrease quantity"
        >
          −
        </button>
      </CartForm>
      <span className="w-7 text-center text-sm font-medium text-gray-900">
        {line.quantity}
      </span>
      <CartForm
        route="/cart"
        action={CartForm.ACTIONS.LinesUpdate}
        inputs={{
          lines: [{id: line.id, quantity: line.quantity + 1}],
        }}
      >
        <button
          type="submit"
          className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors text-sm font-bold"
          aria-label="Increase quantity"
        >
          +
        </button>
      </CartForm>
    </div>
  );
}
