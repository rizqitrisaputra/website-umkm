const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = [];
let activeCategory = "Semua";

console.log("Target DOM P13-P14 ditemukan:", {
  catalogStatus,
  produkGrid,
  produkRingkasan,
  produkUnggulan,
  jumlahTombolFilter: tombolFilter.length
});

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(nilai);
}

function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "empty" };
  }
  if (stok <= 5) {
    return { label: `Stok terbatas (${stok})`, className: "warning" };
  }
  return { label: `Tersedia (${stok})`, className: "success" };
}

function setStatus(state, message) {
  if (!catalogStatus) return;
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

function createProductCard(product) {
  const col = document.createElement("article");
  col.className = "col-md-6 col-lg-4";

  const card = document.createElement("div");
  card.className = "card js-product-card h-100 shadow-sm";

  const cardBody = document.createElement("div");
  cardBody.className = "card-body d-flex flex-column";

  if (product.featured) {
    const badgeFeatured = document.createElement("span");
    badgeFeatured.className = "badge text-bg-warning align-self-start mb-2";
    badgeFeatured.innerHTML = '<i class="bi bi-star-fill me-1" aria-hidden="true"></i>Unggulan';
    cardBody.append(badgeFeatured);
  }

  const title = document.createElement("h3");
  title.className = "h5 card-title";
  title.textContent = product.name;

  const category = document.createElement("p");
  category.className = "category-text mb-2";
  category.textContent = `Kategori: ${product.category}`;

  const desc = document.createElement("p");
  desc.className = "product-desc card-text";
  desc.textContent = product.description || "";

  const price = document.createElement("p");
  price.className = "price mb-2";
  price.textContent = formatRupiah(product.price);

  const stock = document.createElement("span");
  const status = statusStok(product.stock);
  stock.className = "badge stock-badge align-self-start mb-3";
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  const cardActions = document.createElement("div");
  cardActions.className = "card-actions mt-auto pt-2 d-flex flex-wrap gap-2";

  const linkTanya = document.createElement("a");
  linkTanya.className = "btn btn-primary btn-sm";
  linkTanya.href = "kontak.html";
  linkTanya.innerHTML = '<i class="bi bi-chat-dots me-1" aria-hidden="true"></i>Tanya produk';
  cardActions.append(linkTanya);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.className = "btn btn-outline-secondary btn-sm";
  removeButton.addEventListener("click", () => {
    col.remove();
    console.log(`Elemen kartu ${product.name} disembunyikan dari DOM.`);
  });
  cardActions.append(removeButton);

  cardBody.append(title, category, desc, price, stock, cardActions);
  card.append(cardBody);
  col.append(card);
  return col;
}

function createEmptyState(category) {
  const wrapper = document.createElement("div");
  wrapper.className = "col-12";

  const empty = document.createElement("p");
  empty.className = "empty-state mb-0";
  empty.textContent =
    category === "Semua"
      ? "Belum ada produk pada data JSON."
      : `Belum ada produk pada kategori "${category}".`;

  wrapper.append(empty);
  return wrapper;
}

function renderProducts(items) {
  if (!produkGrid || !produkRingkasan) return;

  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState(activeCategory));
    produkRingkasan.textContent = "0 produk ditemukan.";
    setStatus(
      "empty",
      products.length === 0
        ? "Request berhasil, tetapi data JSON kosong."
        : `Tidak ada produk untuk kategori "${activeCategory}".`
    );
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  produkRingkasan.textContent = `${items.length} produk ditampilkan untuk kategori "${activeCategory}".`;
  setStatus("success", `${items.length} produk berhasil dimuat (${activeCategory}).`);
}

function updateFeaturedSummary(items) {
  if (!produkUnggulan) return;
  const unggulan = items.filter((item) => item.featured).map((item) => item.name);
  produkUnggulan.textContent =
    unggulan.length > 0
      ? `Produk unggulan: ${unggulan.join(", ")}`
      : "Belum ada produk unggulan.";
}

function applyFilter(category) {
  activeCategory = category;
  const filtered =
    category === "Semua"
      ? products
      : products.filter((product) => product.category === category);

  renderProducts(filtered);
}

async function loadProducts() {
  if (!produkGrid) return;

  try {
    setStatus("loading", "Memuat data produk...");
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status} (${response.statusText || "Not Found"})`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format data JSON harus berupa array.");
    }

    products = data;
    updateFeaturedSummary(products);
    applyFilter(activeCategory);
  } catch (error) {
    console.error("Gagal memuat katalog JSON:", error);
    produkGrid.replaceChildren();
    if (produkRingkasan) produkRingkasan.textContent = "Data produk gagal dimuat.";
    if (produkUnggulan) produkUnggulan.textContent = "-";
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    const activeBtn = event.currentTarget;
    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    activeBtn.classList.add("is-active");
    applyFilter(activeBtn.dataset.filter ?? "Semua");
  });
});

loadProducts();