<script lang="ts">
  import type { Product } from "../js/types.mts";
  // onQuickView is optional so the card still works anywhere without a modal
  let { product, onQuickView }: { product: Product; onQuickView?: (product: Product) => void } =
    $props();
</script>

<li class="product-card">
  <a href={`/products/${product.id}/`}>
    <img src={product.images.primaryMedium} alt={product.name} />
    <h3 class="card__brand">{product.brand.name}</h3>
    <h2 class="card__name">{product.nameWithoutBrand}</h2>
    <p class="product-card__price">${product.finalPrice}</p>
  </a>
  {#if onQuickView}
    <button
      class="quick-view-button"
      type="button"
      aria-label={`Quick view ${product.name}`}
      onclick={() => onQuickView(product)}
    >
      Quick view
    </button>
  {/if}
</li>

<style>
  .quick-view-button {
    margin: 0.5em 0 0;
    padding: 0.4em 1em;
    font-size: var(--small-font);
  }
</style>
