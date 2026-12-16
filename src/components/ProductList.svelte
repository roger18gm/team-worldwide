<script lang="ts">
  import { onMount } from "svelte";
  import { getProducts, searchProducts } from "../js/productData.mts";
  import type { Product } from "../js/types.mts";
  import { getParam } from "../js/utils.mts";
  import ProductSummary from "./ProductSummary.svelte";
  import QuickView from "./QuickView.svelte";
  import Breadcrumbs from "./Breadcrumbs.svelte"; // <-- Import added

  // Reactive state for data fetched from the API
  let category = $state("");
  let searchQuery = $state("");
  let isLoaded = $state(false);
  let loadError = $state("");
  let products: Product[] = $state([]);

  // The product shown in the quick view modal (null = closed)
  let quickViewProduct: Product | null = $state(null);
  
  // Reactive state for the current sorting criterion
  let sortBy = $state("default"); 

  async function init() {
    // A ?q= in the URL means we came from the navbar search box
    searchQuery = getParam("q")?.trim() || "";
    if (searchQuery) {
      try {
        const data = await searchProducts(searchQuery);
        products = data.results;
      } catch {
        loadError = "We couldn't load search results. Please try again.";
      }
    } else {
      category = getParam("category") || "";
      const data = await getProducts(category);
      products = data.results;
    }
    isLoaded = true;
  }

  onMount(init);

  // $derived.by is the recommended way for multi-step logic (like sorting)
  let sortedProducts = $derived.by(() => {
    let sorted = [...products];

    if (sortBy === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.finalPrice - b.finalPrice); 
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.finalPrice - a.finalPrice);
    }
    
    return sorted;
  });
</script>

<!-- Breadcrumb inserted right below the navbar logic -->
<!-- It receives the category and the total count of products -->
<Breadcrumbs category={searchQuery ? `Search: "${searchQuery}"` : category} itemCount={products.length} />

<div class="header-container">
  {#if searchQuery}
    <h2>Search results for "{searchQuery}"</h2>
  {:else}
    <h2>Top products: {category}</h2>
  {/if}
  
  <div class="sort-controls">
    <label for="sort-select">Sort by:</label>
    <select id="sort-select" bind:value={sortBy}>
      <option value="default">Relevance</option>
      <option value="name">Name (A-Z)</option>
      <option value="price-asc">Price (Low to High)</option>
      <option value="price-desc">Price (High to Low)</option>
    </select>
  </div>
</div>

{#if loadError}
  <p class="no-results">{loadError}</p>
{:else if searchQuery && isLoaded && products.length === 0}
  <p class="no-results">No products matched "{searchQuery}". Try a different word, like "tent" or "backpack".</p>
{/if}

<ul class="product-list">
  {#each sortedProducts as product (product.id)} 
    <ProductSummary {product} onQuickView={(selected) => (quickViewProduct = selected)} />
  {/each}
</ul>
<style>
  .no-results {
    padding: 0 0.5em;
  }
</style>

<QuickView product={quickViewProduct} onClose={() => (quickViewProduct = null)} />
