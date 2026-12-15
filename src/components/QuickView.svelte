<script lang="ts">
  import type { Product } from "../js/types.mts";

  // product: the product to show, or null when the modal is closed
  // onClose: called when the modal closes so the list can clear its selection
  let { product, onClose }: { product: Product | null; onClose: () => void } = $props();

  let dialog: HTMLDialogElement | undefined = $state();

  // Open the native <dialog> as a modal whenever a product is chosen.
  // showModal() handles Escape, keeps keyboard focus inside, and dims the page.
  $effect(() => {
    if (product && dialog && !dialog.open) dialog.showModal();
    if (!product && dialog?.open) dialog.close();
  });

  const hasDiscount = $derived(
    product ? product.suggestedRetailPrice > product.finalPrice : false,
  );
  const discountPercent = $derived(
    product && hasDiscount
      ? Math.round((1 - product.finalPrice / product.suggestedRetailPrice) * 100)
      : 0,
  );

  // Clicking the dark backdrop (outside the white box) closes the modal
  function handleBackdropClick(event: MouseEvent) {
    if (event.target === dialog) dialog?.close();
  }
</script>

<dialog
  bind:this={dialog}
  class="quick-view"
  aria-labelledby="quick-view-title"
  onclose={onClose}
  onclick={handleBackdropClick}
>
  {#if product}
    <div class="quick-view__content">
      <button
        class="quick-view__close"
        type="button"
        aria-label="Close quick view"
        onclick={() => dialog?.close()}
      >
        &times;
      </button>

      <img
        class="quick-view__image"
        src={product.images.primaryLarge}
        alt={product.name}
      />

      <div class="quick-view__info">
        <h3 class="quick-view__brand">{product.brand.name}</h3>
        <h2 id="quick-view-title" class="quick-view__name">{product.nameWithoutBrand}</h2>

        <div class="quick-view__price">
          {#if hasDiscount}
            <span class="quick-view__badge">Save {discountPercent}%</span>
            <s class="quick-view__original">${product.suggestedRetailPrice}</s>
          {/if}
          <span class="quick-view__final">${product.finalPrice}</span>
        </div>

        {#if product.colors?.length}
          <p class="quick-view__color">
            Color: {product.colors.map((color) => color.colorName).join(", ")}
          </p>
        {/if}

        <!-- Same description HTML the product detail page shows -->
        <div class="quick-view__description">{@html product.descriptionHtmlSimple}</div>

        <a class="quick-view__details-link" href={`/products/${product.id}/`}>
          View full details &rarr;
        </a>
      </div>
    </div>
  {/if}
</dialog>

<style>
  .quick-view {
    width: min(760px, calc(100% - 2em));
    max-height: calc(100% - 2em);
    padding: 0;
    border: 0;
    border-radius: 6px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25);
    color: var(--dark-grey);
  }
  .quick-view::backdrop {
    background: rgba(0, 0, 0, 0.55);
  }
  .quick-view__content {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5em;
    padding: 2em 1.5em 1.5em;
  }
  .quick-view__close {
    position: absolute;
    top: 0.3em;
    right: 0.4em;
    margin: 0;
    padding: 0 0.3em;
    border: 0;
    background: none;
    color: var(--dark-grey);
    font-size: 2em;
    line-height: 1;
    cursor: pointer;
  }
  .quick-view__close:hover {
    color: var(--primary-color);
  }
  .quick-view__image {
    width: 100%;
    align-self: start;
  }
  .quick-view__brand {
    margin: 0;
    font-size: var(--small-font);
  }
  .quick-view__name {
    margin: 0.3em 0 0.6em;
    font-size: 1.3em;
  }
  .quick-view__price {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 0.6em;
  }
  .quick-view__badge {
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #e63946;
    color: white;
    font-size: 0.8rem;
    font-weight: bold;
  }
  .quick-view__original {
    color: #888;
  }
  .quick-view__final {
    color: #2a9d8f;
    font-size: 1.3rem;
    font-weight: bold;
  }
  .quick-view__color {
    margin: 0 0 0.6em;
    font-size: var(--small-font);
  }
  .quick-view__description {
    font-size: var(--small-font);
    line-height: 1.5;
  }
  .quick-view__details-link {
    display: inline-block;
    margin-top: 1em;
    font-weight: bold;
  }

  @media screen and (max-width: 600px) {
    .quick-view__content {
      grid-template-columns: 1fr;
      gap: 0.5em;
    }
  }
</style>
