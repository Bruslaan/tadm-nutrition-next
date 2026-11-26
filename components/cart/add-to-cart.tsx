'use client';

import { PlusIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import { addItem } from 'components/cart/actions';
import { useProduct } from 'components/product/product-context';
import { Product, ProductVariant } from 'lib/shopify/types';
import { useActionState } from 'react';
import { useDictionary } from '../../app/DictProvider';
import { useCart } from './cart-context';
import { isStoreSoldOut } from '../../lib/store-status';

function SubmitButton({
  availableForSale,
  selectedVariantId
}: {
  availableForSale: boolean;
  selectedVariantId: string | undefined;
}) {
  const { dictionary } = useDictionary();
  const buttonClasses =
    'relative flex w-full items-center justify-center rounded-xl bg-black p-4 tracking-wide text-white';
  const disabledClasses = 'cursor-not-allowed opacity-60 hover:opacity-60';

  if (isStoreSoldOut || !availableForSale) {
    return (
      <button disabled className={clsx(buttonClasses, disabledClasses)}>
        {(dictionary as { stock?: { soldOut?: string } }).stock?.soldOut ?? 'Out Of Stock'}
      </button>
    );
  }

  if (!selectedVariantId) {
    return (
      <button
        aria-label="Please select an option"
        disabled
        className={clsx(buttonClasses, disabledClasses)}
      >
        <div className="absolute left-0 ml-4 cursor-pointer">
          <PlusIcon className="h-5" />
        </div>
        {dictionary.addToCart as string}
      </button>
    );
  }

  return (
    <button
      data-goal="add_to_cart"
      plausible-event-name="Cart+Click"
      aria-label="Add to cart"
      className={clsx(buttonClasses, {
        'plausible-event-name=Cart+Click hover:opacity-90': true
      })}
    >
      <div className="absolute left-0 ml-4">
        <PlusIcon className="h-5" />
      </div>
      {dictionary.addToCart as string}
    </button>
  );
}

export function AddToCart({ product }: { product: Product }) {
  const { variants, availableForSale } = product;
  const { addCartItem } = useCart();
  const { state } = useProduct();
  const [message, formAction] = useActionState(addItem, null);

  const variant = variants.find((variant: ProductVariant) =>
    variant.selectedOptions.every((option) => option.value === state[option.name.toLowerCase()])
  );
  const defaultVariantId = variants.length === 1 ? variants[0]?.id : undefined;
  const selectedVariantId = variant?.id || defaultVariantId;
  const finalVariant = variants.find((variant) => variant.id === selectedVariantId)!;
  const actionWithVariant = formAction.bind(null, selectedVariantId);
  return (
    <form
      action={async () => {
        addCartItem(finalVariant, product);
        await actionWithVariant();
      }}
    >
      <SubmitButton availableForSale={availableForSale} selectedVariantId={selectedVariantId} />
      <p aria-live="polite" className="sr-only" role="status">
        {message?.message ?? ''}
      </p>
    </form>
  );
}
