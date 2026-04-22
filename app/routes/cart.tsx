import {useLoaderData, data, type HeadersFunction, Link} from 'react-router';
import type {Route} from './+types/cart';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm, Image, Money} from '@shopify/hydrogen';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Aurora Store | Cart'}];
};

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: Route.ActionArgs) {
  const {cart} = context;
  const formData = await request.formData();
  const {action: cartAction, inputs} = CartForm.getFormInput(formData);

  if (!cartAction) {
    throw new Error('No action provided');
  }

  let status = 200;
  let result: CartQueryDataReturn;

  switch (cartAction) {
    case CartForm.ACTIONS.LinesAdd:
      result = await cart.addLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesUpdate:
      result = await cart.updateLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds);
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];
      discountCodes.push(...inputs.discountCodes);
      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesAdd: {
      const formGiftCardCode = inputs.giftCardCode;
      const giftCardCodes = (
        formGiftCardCode ? [formGiftCardCode] : []
      ) as string[];
      result = await cart.addGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesRemove: {
      result = await cart.removeGiftCardCodes(inputs.giftCardCodes as string[]);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({...inputs.buyerIdentity});
      break;
    }
    default:
      throw new Error(`${cartAction} cart action is not defined`);
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const {cart: cartResult, errors, warnings} = result;

  const redirectTo = formData.get('redirectTo') ?? null;
  if (typeof redirectTo === 'string') {
    status = 303;
    headers.set('Location', redirectTo);
  }

  return data(
    {cart: cartResult, errors, warnings, analytics: {cartId}},
    {status, headers},
  );
}

export async function loader({context}: Route.LoaderArgs) {
  const {cart} = context;
  return await cart.get();
}

export default function CartPage() {
  const cart = useLoaderData<typeof loader>();
  const lines = cart?.lines?.nodes ?? [];
  const isEmpty = lines.length === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Your Cart</h1>
      {!isEmpty && (
        <p className="text-gray-500 mb-8">
          {cart?.totalQuantity} item{(cart?.totalQuantity ?? 0) > 1 ? 's' : ''}
        </p>
      )}

      {isEmpty ? (
        <EmptyCartState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Cart Lines */}
          <div className="lg:col-span-2">
            <ul className="divide-y divide-gray-100">
              {lines.map((line) => {
                if (line.__typename !== 'CartLine') return null;
                const variant = line.merchandise;
                if (variant.__typename !== 'ProductVariant') return null;

                return (
                  <li key={line.id} className="py-6 flex gap-5">
                    {/* Thumbnail */}
                    <Link
                      to={`/products/${variant.product.handle}`}
                      className="flex-shrink-0"
                    >
                      {variant.image ? (
                        <Image
                          data={variant.image}
                          width={100}
                          height={100}
                          className="w-24 h-24 object-cover rounded-xl border border-gray-100"
                        />
                      ) : (
                        <div className="w-24 h-24 bg-gray-100 rounded-xl" />
                      )}
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-3">
                        <div>
                          <Link
                            to={`/products/${variant.product.handle}`}
                            className="font-semibold text-gray-900 hover:text-shopify transition-colors"
                          >
                            {variant.product.title}
                          </Link>
                          <div className="mt-1 space-y-0.5">
                            {variant.selectedOptions.map((opt) => (
                              <p key={opt.name} className="text-sm text-gray-500">
                                {opt.name}: {opt.value}
                              </p>
                            ))}
                          </div>
                        </div>
                        <Money
                          data={line.cost.totalAmount}
                          className="font-bold text-gray-900 whitespace-nowrap"
                        />
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        {/* Quantity */}
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <CartForm
                            route="/cart"
                            action={CartForm.ACTIONS.LinesUpdate}
                            inputs={{
                              lines: [
                                {
                                  id: line.id,
                                  quantity: Math.max(0, line.quantity - 1),
                                },
                              ],
                            }}
                          >
                            <button
                              type="submit"
                              className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors font-bold text-lg"
                            >
                              −
                            </button>
                          </CartForm>
                          <span className="w-10 text-center text-sm font-semibold text-gray-900">
                            {line.quantity}
                          </span>
                          <CartForm
                            route="/cart"
                            action={CartForm.ACTIONS.LinesUpdate}
                            inputs={{
                              lines: [
                                {id: line.id, quantity: line.quantity + 1},
                              ],
                            }}
                          >
                            <button
                              type="submit"
                              className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors font-bold text-lg"
                            >
                              +
                            </button>
                          </CartForm>
                        </div>

                        {/* Remove */}
                        <CartForm
                          route="/cart"
                          action={CartForm.ACTIONS.LinesRemove}
                          inputs={{lineIds: [line.id]}}
                        >
                          <button
                            type="submit"
                            className="text-sm text-red-400 hover:text-red-600 transition-colors flex items-center gap-1"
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
                            Remove
                          </button>
                        </CartForm>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Order Summary */}
          {cart && (
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-2xl p-6 sticky top-24">
                <h2 className="text-lg font-bold text-gray-900 mb-5">
                  Order Summary
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <Money
                      data={cart.cost.subtotalAmount}
                      className="font-semibold text-gray-900"
                    />
                  </div>
                  {cart.cost.totalTaxAmount && (
                    <div className="flex justify-between text-gray-500">
                      <span>Estimated tax</span>
                      <Money data={cart.cost.totalTaxAmount} />
                    </div>
                  )}
                  <div className="flex justify-between text-gray-500 text-xs">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-base text-gray-900">
                    <span>Total</span>
                    <Money data={cart.cost.totalAmount} />
                  </div>
                </div>

                <a
                  href={cart.checkoutUrl}
                  className="mt-6 block w-full bg-shopify hover:bg-shopify-dark text-white font-bold py-4 rounded-xl text-center transition-colors shadow-lg shadow-shopify/20"
                >
                  Proceed to Checkout →
                </a>
                <Link
                  to="/collections/all"
                  className="mt-3 block text-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Continue Shopping
                </Link>

                <p className="mt-4 text-xs text-gray-400 text-center">
                  Secure checkout powered by Shopify
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyCartState() {
  return (
    <div className="text-center py-24">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg
          className="w-10 h-10 text-gray-400"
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
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Your cart is empty
      </h2>
      <p className="text-gray-500 mb-8 max-w-sm mx-auto">
        Looks like you haven&apos;t added anything to your cart yet. Start
        exploring our products!
      </p>
      <Link
        to="/collections/all"
        className="inline-block bg-shopify hover:bg-shopify-dark text-white font-bold px-8 py-4 rounded-xl transition-colors shadow-lg shadow-shopify/20"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
