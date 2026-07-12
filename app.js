const CATEGORIES = {
  Candy: ["Gummy Bears", "Sour Gummies", "Sour Belts", "Jelly Beans", "Cotton Candy", "Lollipops", "Hard Candy", "Caramel Candy", "Mints", "Taffy", "Licorice", "Marshmallows", "Bubble Gum", "Rock Candy", "Candy Mixes", "Assorted Candy Boxes"],
  Chocolate: ["Milk Chocolate", "Dark Chocolate", "White Chocolate", "Chocolate Bars", "Chocolate Truffles", "Filled Chocolates", "Chocolate Gift Boxes", "Chocolate Covered Nuts", "Chocolate Covered Fruit", "Hot Chocolate Mixes"],
  Snacks: ["Chips", "Crackers", "Popcorn", "Cookies", "Granola Bars", "Trail Mix", "Pretzels"],
  Drinks: ["Soda", "Juice", "Sparkling Water", "Coffee", "Tea", "Energy Drinks"],
  Electronics: ["Smartphones", "Tablets", "Laptops", "Desktop PCs", "Gaming PCs", "Monitors", "TVs", "Headphones", "Earbuds", "Smart Watches", "Keyboards", "Mice", "Speakers", "Cameras", "VR Headsets", "Drones", "Chargers", "Power Banks", "Routers", "SSDs", "USB Drives"],
  Gaming: ["Consoles", "Controllers", "Gaming Chairs", "RGB Lights", "Gaming Desks", "PC Components"],
  "Home & Kitchen": ["Blenders", "Coffee Makers", "Air Fryers", "Microwaves", "Storage Containers", "Cookware", "Plates", "Furniture", "Lamps", "Decorations"],
  Clothing: ["Hoodies", "T-Shirts", "Jeans", "Jackets", "Shoes", "Hats", "Socks", "Backpacks"],
  Books: ["Fiction", "Mystery", "Fantasy", "Cookbooks", "Children's Books", "Educational Books"],
  Toys: ["Building Blocks", "Plush Toys", "Board Games", "STEM Kits", "RC Cars", "Dolls", "Action Figures"],
  Beauty: ["Shampoo", "Conditioner", "Soap", "Lotion", "Skincare", "Makeup", "Perfume"],
  Sports: ["Basketballs", "Soccer Balls", "Footballs", "Dumbbells", "Yoga Mats", "Camping Gear", "Bicycles"],
  "Pet Supplies": ["Dog Food", "Cat Trees", "Bird Cages", "Fish Tanks", "Pet Toys"],
  Office: ["Notebooks", "Pens", "Desks", "Chairs", "Printers", "Calculators"]
};

const BRANDS = ["Northline", "Aster & Vale", "Cobalt Finch", "LumaForge", "BrightNest", "UrbanCrate", "Verdant Lab", "MiraMode", "PulseArc", "Juniper Row", "HearthPilot", "NovaSprig"];
const ADJECTIVES = ["Signature", "Prime", "Reserve", "Metro", "Studio", "Summit", "Velocity", "Heritage", "Luxe", "Everyday", "Pro", "Essential", "Ultra", "Craft", "Cloud"];
const COLORS = ["#0f6f7f", "#c87900", "#2557a7", "#13795b", "#763f98", "#b42318", "#334155", "#d97706"];
const USERS = ["Maya R.", "Dylan C.", "Anika S.", "Jordan P.", "Samira K.", "Theo N.", "Nora L.", "Iris M.", "Caleb W.", "Priya D."];
const SCREENS = ["homeScreen", "resultsScreen", "productScreen", "recommendationsScreen", "reviewsScreen", "cartScreen", "ordersScreen", "trackingScreen"];

let catalog = [];
let currentProduct = null;
let currentImage = 0;
let cart = [];
let orders = [];
let reviewOffset = 0;
let activeFilter = "all";
let spinTimer = null;
let trackingTimer = null;
let trackingIndex = 0;
let activeOrder = null;

const $ = (id) => document.getElementById(id);
const money = (value) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[rand(0, items.length - 1)];

function init() {
  catalog = generateCatalog();
  currentProduct = catalog.find((p) => p.subcategory === "Smartphones") || catalog[0];
  buildDepartments();
  renderHome();
  renderProduct(currentProduct, false);
  bindEvents();
  showScreen("homeScreen");
}

function generateCatalog() {
  const products = [];
  Object.entries(CATEGORIES).forEach(([category, subs], categoryIndex) => {
    subs.forEach((subcategory, subIndex) => {
      for (let i = 0; i < 20; i += 1) {
        const seed = categoryIndex * 600 + subIndex * 28 + i;
        const brand = BRANDS[seed % BRANDS.length];
        const title = `${brand} ${ADJECTIVES[seed % ADJECTIVES.length]} ${subcategory} ${modelName(seed)}`;
        const price = priceFor(category);
        const discount = seed % 3 === 0 ? rand(10, 40) : seed % 7 === 0 ? rand(5, 18) : 0;
        products.push({
          seed,
          id: `SC-${100000 + seed}`,
          category,
          subcategory,
          brand,
          title,
          price,
          originalPrice: discount ? price / (1 - discount / 100) : price,
          discount,
          rating: +(3.7 + ((seed * 17) % 13) / 10).toFixed(1),
          reviewCount: 180 + ((seed * 97) % 9400),
          purchases: 1200 + ((seed * 311) % 125000),
          availability: pick(["In Stock", "In Stock", "Low Stock", "Only 7 left"]),
          imageCount: 7 + (seed % 4),
          warehouse: pick(["SkyCart Northside Hub", "SkyCart Lakeside Hub", "SkyCart Metro Distribution Center"]),
          specs: specsFor(category, subcategory),
          bullets: bulletsFor(category, subcategory, brand)
        });
      }
    });
  });
  return products;
}

function modelName(seed) {
  return `${["XR", "Nova", "Atlas", "Vero", "Ion", "Arc", "Maven", "Slate", "Halo", "Terra"][seed % 10]} ${100 + (seed * 37) % 900}`;
}

function priceFor(category) {
  const ranges = {
    Candy: [3, 35], Chocolate: [5, 80], Snacks: [3, 40], Drinks: [5, 50],
    Electronics: [20, 2499], Gaming: [25, 1899], "Home & Kitchen": [13, 899],
    Clothing: [9, 230], Books: [6, 60], Toys: [10, 180], Beauty: [7, 150],
    Sports: [9, 1199], "Pet Supplies": [6, 399], Office: [3, 699]
  };
  const [min, max] = ranges[category];
  return +(min + Math.random() * (max - min)).toFixed(2);
}

function specsFor(category, sub) {
  if (["Electronics", "Gaming", "Office"].includes(category)) return [["Screen Size", `${rand(6, 32)} in`], ["Processor", pick(["Astra X2", "Cobalt 8-Core", "Zenith M7"])], ["Storage", `${pick([128, 256, 512, 1024])} GB`], ["RAM", `${pick([8, 16, 32])} GB`], ["Battery Life", `${rand(8, 28)} hours`], ["Connectivity", "Wi-Fi 6E, Bluetooth 5.3, USB-C"], ["Warranty", "2 years"]];
  if (["Candy", "Chocolate", "Snacks", "Drinks"].includes(category)) return [["Flavor", pick(["Berry Citrus", "Tropical Mix", "Sea Salt", "Vanilla Bean"])], ["Weight", `${rand(6, 48)} oz`], ["Serving Size", `${rand(24, 42)} g`], ["Calories", `${rand(80, 230)} per serving`], ["Allergens", pick(["None declared", "May contain soy", "May contain nuts"])], ["Shelf Life", `${rand(6, 24)} months`]];
  if (category === "Clothing") return [["Material", pick(["Cotton blend", "Recycled polyester", "Stretch denim"])], ["Size Chart", "XS-3XL"], ["Color", pick(["Graphite", "Ivory", "Evergreen", "Deep Blue"])], ["Care", "Machine wash cold"], ["Fit", pick(["Regular", "Relaxed", "Slim"])]];
  if (category === "Toys") return [["Recommended Age", `${rand(3, 12)}+`], ["Pieces", `${rand(12, 640)}`], ["Materials", "BPA-free plastic and fabric"], ["Safety", "Meets ASTM toy safety standards"]];
  return [["Category", sub], ["Material", pick(["Composite", "Stainless steel", "Cotton blend"])], ["Dimensions", `${rand(4, 36)} x ${rand(4, 36)} x ${rand(2, 20)} in`], ["Weight", `${rand(1, 35)} lb`], ["Warranty", `${rand(1, 3)} years`]];
}

function bulletsFor(category, sub, brand) {
  return [
    `${brand} ${sub.toLowerCase()} created for a polished marketplace demo.`,
    "Original generated product images, reviews, recommendations, and specs.",
    "Displayed prices are visual only; no payment or checkout system exists.",
    "Eligible for fictional neighborhood tracking after a simulated order."
  ];
}

function productImage(product, variant = 0) {
  if (!product.images) product.images = Array.from({ length: product.imageCount }, (_, i) => svgData(product, i));
  return product.images[variant % product.images.length];
}

function svgData(product, variant) {
  const color = COLORS[(product.seed + variant) % COLORS.length];
  const accent = COLORS[(product.seed + variant + 3) % COLORS.length];
  const isFood = ["Candy", "Chocolate", "Snacks", "Drinks"].includes(product.category);
  const isDevice = ["Electronics", "Gaming", "Office"].includes(product.category);
  const shape = isDevice
    ? `<rect x="265" y="115" width="410" height="355" rx="34" fill="#fff" stroke="${color}" stroke-width="16"/><rect x="305" y="168" width="330" height="220" rx="18" fill="${color}" opacity=".14"/><circle cx="470" cy="424" r="15" fill="${accent}"/><rect x="375" y="494" width="190" height="24" rx="12" fill="${accent}" opacity=".55"/>`
    : isFood
    ? `<path d="M250 215c24-70 120-95 220-95s196 25 220 95v260c0 55-45 95-104 95H354c-59 0-104-40-104-95V215z" fill="#fff" stroke="${color}" stroke-width="16"/><circle cx="370" cy="320" r="44" fill="${accent}"/><circle cx="512" cy="302" r="36" fill="${color}" opacity=".76"/><circle cx="588" cy="410" r="50" fill="${accent}" opacity=".45"/>`
    : `<rect x="215" y="138" width="510" height="395" rx="42" fill="#fff" stroke="${color}" stroke-width="16"/><path d="M260 420c115-150 305-155 420-6" fill="none" stroke="${accent}" stroke-width="36" stroke-linecap="round"/><circle cx="355" cy="282" r="66" fill="${color}" opacity=".18"/><circle cx="555" cy="264" r="48" fill="${accent}" opacity=".65"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 940 700"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8fafc"/><stop offset=".56" stop-color="#edf6f5"/><stop offset="1" stop-color="#fff7e6"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy="24" stdDeviation="22" flood-color="#17202a" flood-opacity=".18"/></filter></defs><rect width="940" height="700" fill="url(#bg)"/><g filter="url(#shadow)">${shape}</g><text x="470" y="610" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="42" font-weight="800" fill="#17202a">${escapeXml(product.subcategory)}</text><text x="470" y="650" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#637083">${escapeXml(product.brand)} image ${variant + 1}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeXml(text) {
  return String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function buildDepartments() {
  $("categorySelect").innerHTML = `<option value="All">All Departments</option>${Object.keys(CATEGORIES).map((cat) => `<option value="${cat}">${cat}</option>`).join("")}`;
  $("categoryRail").innerHTML = Object.keys(CATEGORIES).slice(0, 12).map((cat) => `<button type="button" data-category="${cat}">${cat}</button>`).join("");
}

function showScreen(screenId, options = {}) {
  SCREENS.forEach((id) => $(id).classList.toggle("hidden", id !== screenId && !(options.productExtras && (id === "recommendationsScreen" || id === "reviewsScreen"))));
  if (!options.keepScroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHome() {
  const hero = catalog.find((p) => p.discount >= 30) || catalog[0];
  $("heroDeal").innerHTML = productTile(hero, "hero");
  const sections = [
    ["Picks of the Week", bestProducts("rating", 8)],
    ["Trending in Electronics", catalog.filter((p) => p.category === "Electronics").slice(0, 8)],
    ["Candy, Chocolate, and Snacks", catalog.filter((p) => ["Candy", "Chocolate", "Snacks"].includes(p.category)).slice(8, 16)],
    ["Home, Office, and Daily Essentials", catalog.filter((p) => ["Home & Kitchen", "Office", "Beauty"].includes(p.category)).slice(10, 18)]
  ];
  $("homeSections").innerHTML = sections.map(([title, items]) => `<section class="home-section"><h2>${title}</h2><div class="product-row">${items.map((item) => productTile(item)).join("")}</div></section>`).join("");
}

function bestProducts(key, count) {
  return [...catalog].sort((a, b) => b[key] - a[key]).slice(0, count);
}

function renderResults(query = $("searchInput").value) {
  let results = rankedSearch(query);
  if (activeFilter === "deals") results = results.filter((p) => p.discount);
  if (activeFilter === "top") results = results.filter((p) => p.rating >= 4.5);
  if (activeFilter === "stock") results = results.filter((p) => p.availability === "In Stock");
  const sort = $("sortSelect").value;
  if (sort === "rating") results.sort((a, b) => b.rating - a.rating);
  if (sort === "price-low") results.sort((a, b) => a.price - b.price);
  if (sort === "price-high") results.sort((a, b) => b.price - a.price);
  $("resultsTitle").textContent = query.trim() ? `Results for "${query.trim()}"` : "All results";
  $("resultsSummary").textContent = `${results.length} simulated items. Product images are generated original artwork.`;
  $("resultsGrid").innerHTML = results.slice(0, 40).map(resultItem).join("");
  showScreen("resultsScreen", { keepScroll: true });
}

function rankedSearch(query) {
  const department = $("categorySelect").value;
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const pool = catalog.filter((p) => department === "All" || p.category === department);
  if (!terms.length) return pool;
  return pool.map((p) => {
    const text = `${p.title} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase();
    let score = 0;
    terms.forEach((term) => {
      if (p.subcategory.toLowerCase().includes(term)) score += 8;
      if (p.category.toLowerCase().includes(term)) score += 5;
      if (p.brand.toLowerCase().includes(term)) score += 4;
      if (text.includes(term)) score += 3;
    });
    score += p.rating / 5 + p.purchases / 150000;
    return { product: p, score };
  }).filter((item) => item.score > 1).sort((a, b) => b.score - a.score).map((item) => item.product);
}

function renderProduct(product, includeExtras = true) {
  currentProduct = product;
  productImage(product);
  product.reviews ||= generateReviews(product);
  currentImage = 0;
  reviewOffset = 0;
  $("brandStore").textContent = `Visit the ${product.brand} Store`;
  $("productTitle").textContent = product.title;
  $("stars").textContent = starText(product.rating);
  $("ratingText").textContent = `${product.rating.toFixed(1)} out of 5`;
  $("reviewJump").textContent = `${product.reviewCount.toLocaleString()} ratings`;
  $("summary").textContent = `${product.brand} ${product.subcategory.toLowerCase()} with complete simulated listing details.`;
  $("availability").textContent = product.availability;
  $("purchases").textContent = `${product.purchases.toLocaleString()}`;
  $("sku").textContent = product.id;
  $("bulletList").innerHTML = product.bullets.map((bullet) => `<li>${bullet}</li>`).join("");
  $("specList").innerHTML = product.specs.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join("");
  $("price").textContent = money(product.price);
  $("discount").textContent = product.discount ? `${product.discount}% off` : "Demo price";
  $("originalPrice").textContent = product.discount ? money(product.originalPrice) : "";
  $("savings").textContent = product.discount ? `Visual savings ${money(product.originalPrice - product.price)}` : "No real payment";
  $("deliveryWindow").textContent = deliveryWindowText();
  $("mainImage").src = product.images[0];
  $("mainImage").alt = product.title;
  $("viewerImage").src = product.images[0];
  $("thumbRail").innerHTML = product.images.map((img, index) => `<button class="thumb${index === 0 ? " active" : ""}" type="button" data-index="${index}"><img src="${img}" alt="${product.title} view ${index + 1}"></button>`).join("");
  $("reviewSummary").textContent = `${product.rating.toFixed(1)} average rating from ${product.reviewCount.toLocaleString()} generated ratings. All reviews are fictional.`;
  renderReviews(true);
  renderRecommendations();
  showScreen("productScreen", { productExtras: includeExtras });
}

function renderRecommendations() {
  const related = catalog.filter((p) => p.id !== currentProduct.id && p.category === currentProduct.category).slice(0, 10);
  $("bundleRow").innerHTML = related.slice(0, 5).map((item) => productTile(item)).join("");
  $("alsoViewed").innerHTML = related.slice(5, 10).map((item) => productTile(item)).join("");
}

function generateReviews(product) {
  return Array.from({ length: 120 }, (_, i) => ({
    user: USERS[(product.seed + i) % USERS.length],
    stars: Math.max(1, Math.min(5, Math.round(product.rating + (i % 3) - 1))),
    title: pick(["Looks premium in the demo", "Useful generated images", "Good simulated shopping flow", "Detailed product page"]),
    text: pick(["The listing has enough detail to compare it with similar items.", "The generated images and simulated tracking make the demo feel complete.", "No real purchase happened, but the marketplace flow is easy to understand."]),
    verified: i % 5 !== 0,
    helpful: rand(0, 420),
    date: new Date(2026, rand(0, 6), rand(1, 28)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    avatar: avatarSvg(product.seed + i),
    images: i % 4 === 0 ? [productImage(product, i + 1)] : []
  }));
}

function avatarSvg(seed) {
  const color = COLORS[seed % COLORS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="60" fill="#f1f5f9"/><circle cx="60" cy="46" r="24" fill="${color}"/><path d="M22 112c8-30 28-45 38-45s30 15 38 45" fill="${color}" opacity=".7"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function renderReviews(reset = false) {
  if (reset) $("reviewList").innerHTML = "";
  const next = currentProduct.reviews.slice(reviewOffset, reviewOffset + 8);
  $("reviewList").insertAdjacentHTML("beforeend", next.map((review) => `<article class="review-card"><img class="avatar" src="${review.avatar}" alt=""><div><div class="review-head"><strong>${review.user}${review.verified ? '<span class="badge">Verified Purchase</span>' : ""}</strong><span>${review.date}</span></div><div class="stars">${starText(review.stars)}</div><div class="review-title">${review.title}</div><p>${review.text}</p><small>${review.helpful} people found this helpful</small><div class="review-images">${review.images.map((image) => `<img src="${image}" alt="Review image">`).join("")}</div></div></article>`).join(""));
  reviewOffset += next.length;
}

function productTile(product, variant = "tile") {
  return `<article class="product-card ${variant}"><button type="button" data-product="${product.id}"><img src="${productImage(product)}" alt="${product.title}"><span class="card-copy"><strong>${product.title}</strong><span class="stars">${starText(product.rating)}</span><span>${money(product.price)} <small>demo only</small></span><em>${product.availability}</em></span></button></article>`;
}

function resultItem(product) {
  return `<article class="result-item"><button type="button" data-product="${product.id}"><img src="${productImage(product)}" alt="${product.title}"><span><strong>${product.title}</strong><span class="stars">${starText(product.rating)}</span><span>${product.rating.toFixed(1)} · ${product.reviewCount.toLocaleString()} ratings</span><b>${money(product.price)}</b><em>${product.discount ? `${product.discount}% off · ` : ""}${product.availability} · FREE Demo Delivery</em><small>No real money or shipping. Simulated listing only.</small></span></button></article>`;
}

function addToCart(product, qty) {
  const existing = cart.find((item) => item.product.id === product.id);
  if (existing) existing.qty += qty;
  else cart.push({ product, qty });
  renderCart();
  updateCartCount();
}

function renderCart() {
  if (!cart.length) {
    $("cartList").innerHTML = `<div class="empty-state">Your simulated cart is empty.</div>`;
    return;
  }
  $("cartList").innerHTML = cart.map(({ product, qty }) => `<article class="cart-item"><img src="${productImage(product)}" alt="${product.title}"><div><h3>${product.title}</h3><p>${product.availability} · ${money(product.price)} demo price</p><span>Qty: ${qty}</span></div></article>`).join("");
}

function updateCartCount() {
  $("cartCount").textContent = cart.reduce((total, item) => total + item.qty, 0);
}

function placeOrder(source = currentProduct) {
  const items = cart.length ? cart.map((item) => ({ ...item })) : [{ product: source, qty: Number($("quantity").value) || 1 }];
  activeOrder = {
    id: `ORD-${rand(10000000, 99999999)}`,
    tracking: `SKY-${rand(1000, 9999)}-${rand(1000, 9999)}-${rand(1000, 9999)}`,
    items,
    created: new Date(),
    eta: new Date(Date.now() + rand(16, 20) * 60000),
    status: "Order created"
  };
  orders.unshift(activeOrder);
  cart = [];
  updateCartCount();
  renderCart();
  renderOrders();
  startTracking();
  showScreen("trackingScreen");
}

function renderOrders() {
  if (!orders.length) {
    $("ordersList").innerHTML = `<div class="empty-state">No simulated orders yet.</div>`;
    return;
  }
  $("ordersList").innerHTML = orders.map((order) => `<article class="order-card"><div><h3>${order.id}</h3><p>${order.items.length} item group · ${order.tracking}</p><strong>${order.status}</strong></div><button type="button" data-track="${order.id}">Track package</button></article>`).join("");
}

function startTracking() {
  clearInterval(trackingTimer);
  trackingIndex = 0;
  const steps = trackingSteps();
  $("trackingSteps").innerHTML = steps.map((step) => `<li>${step.label}<small>${step.time}</small></li>`).join("");
  $("trackingMeta").innerHTML = `<span>Order: ${activeOrder.id}</span><span>Tracking: ${activeOrder.tracking}</span><span>ETA: ${activeOrder.eta.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>`;
  advanceTracking();
  trackingTimer = setInterval(advanceTracking, 75000);
}

function trackingSteps() {
  const base = activeOrder.created;
  return ["Order created", "Packed at SkyCart Hub", "Departed hub", "Out for delivery on Maple Court", "Arriving on Cedar Loop", "Delivered"].map((label, i) => {
    const date = new Date(base.getTime() + i * 3.5 * 60000);
    return { label, time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) };
  });
}

function advanceTracking() {
  const steps = trackingSteps();
  const positions = [["9%", "17%", "0deg", 980], ["25%", "25%", "8deg", 820], ["43%", "36%", "0deg", 650], ["61%", "36%", "0deg", 470], ["80%", "58%", "24deg", 230], ["91%", "82%", "72deg", 0]];
  const index = Math.min(trackingIndex, steps.length - 1);
  const [left, top, angle, dash] = positions[index];
  $("truck").style.left = left;
  $("truck").style.top = top;
  $("truck").style.transform = `translate(-50%, -50%) rotate(${angle})`;
  $("activeRoute").style.strokeDashoffset = dash;
  activeOrder.status = steps[index].label;
  $("trackingLead").textContent = `${activeOrder.id} · estimated by ${activeOrder.eta.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
  $("trackingStatus").textContent = steps[index].label;
  $("trackingMessage").textContent = index === steps.length - 1 ? "Delivered in the simulated neighborhood. No real delivery occurred." : "Tracking updates slowly, about every 75 seconds in this demo, with an overall ETA under 20 minutes.";
  document.querySelectorAll(".tracking-steps li").forEach((li, i) => li.classList.toggle("done", i <= index));
  $("cancelOrder").disabled = index >= 4;
  $("cancelOrder").textContent = index >= 4 ? "Cancellation Closed" : "Cancel Order";
  renderOrders();
  trackingIndex += 1;
  if (trackingIndex >= steps.length) clearInterval(trackingTimer);
}

function bindEvents() {
  $("homeLink").addEventListener("click", () => showScreen("homeScreen"));
  $("menuBtn").addEventListener("click", () => { $("categorySelect").value = "All"; $("searchInput").value = ""; renderResults(""); });
  $("searchForm").addEventListener("submit", (event) => { event.preventDefault(); renderResults($("searchInput").value); });
  $("searchInput").addEventListener("input", () => renderResults($("searchInput").value));
  $("categorySelect").addEventListener("change", () => renderResults($("searchInput").value));
  $("sortSelect").addEventListener("change", () => renderResults($("searchInput").value));
  $("ordersBtn").addEventListener("click", () => { renderOrders(); showScreen("ordersScreen"); });
  $("cartBtn").addEventListener("click", () => { renderCart(); showScreen("cartScreen"); });
  $("cartOrderBtn").addEventListener("click", () => cart.length ? placeOrder(cart[0].product) : toast("Add a simulated item first."));
  $("locationBtn").addEventListener("click", () => toast("Demo Neighborhood is fictional."));
  document.addEventListener("click", (event) => {
    const productBtn = event.target.closest("[data-product]");
    const categoryBtn = event.target.closest("[data-category]");
    const filterBtn = event.target.closest("[data-filter]");
    const thumb = event.target.closest(".thumb");
    const trackBtn = event.target.closest("[data-track]");
    if (productBtn) renderProduct(catalog.find((p) => p.id === productBtn.dataset.product));
    if (categoryBtn) { $("categorySelect").value = categoryBtn.dataset.category; $("searchInput").value = categoryBtn.dataset.category; renderResults(categoryBtn.dataset.category); }
    if (filterBtn) { activeFilter = filterBtn.dataset.filter; document.querySelectorAll(".filter-chip").forEach((btn) => btn.classList.toggle("active", btn === filterBtn)); renderResults($("searchInput").value); }
    if (thumb) setImage(Number(thumb.dataset.index));
    if (trackBtn) { activeOrder = orders.find((order) => order.id === trackBtn.dataset.track) || activeOrder; showScreen("trackingScreen"); }
  });
  $("qtyDown").addEventListener("click", () => $("quantity").value = Math.max(1, Number($("quantity").value) - 1));
  $("qtyUp").addEventListener("click", () => $("quantity").value = Math.min(9, Number($("quantity").value) + 1));
  $("addCart").addEventListener("click", () => { addToCart(currentProduct, Number($("quantity").value)); toast("Added to simulated cart."); });
  $("buyNow").addEventListener("click", () => placeOrder(currentProduct));
  $("wishlist").addEventListener("click", () => toast("Saved to simulated wishlist."));
  $("share").addEventListener("click", () => toast("Share link copied for the demo."));
  $("viewerBtn").addEventListener("click", openViewer);
  $("closeViewer").addEventListener("click", closeViewer);
  $("prevImage").addEventListener("click", () => setImage((currentImage - 1 + currentProduct.images.length) % currentProduct.images.length));
  $("nextImage").addEventListener("click", () => setImage((currentImage + 1) % currentProduct.images.length));
  $("spinBtn").addEventListener("click", toggleSpin);
  $("loadReviews").addEventListener("click", () => renderReviews());
  $("cancelOrder").addEventListener("click", cancelOrder);
  setupZoom();
  setupSwipe($("mainImage"));
  setupSwipe($("viewerImage"));
}

function setImage(index) {
  currentImage = index;
  $("mainImage").src = currentProduct.images[index];
  $("viewerImage").src = currentProduct.images[index];
  document.querySelectorAll(".thumb").forEach((thumb, i) => thumb.classList.toggle("active", i === index));
}

function openViewer() { $("imageViewer").classList.add("open"); $("imageViewer").setAttribute("aria-hidden", "false"); }
function closeViewer() { $("imageViewer").classList.remove("open"); $("imageViewer").setAttribute("aria-hidden", "true"); }

function toggleSpin() {
  if (spinTimer) { clearInterval(spinTimer); spinTimer = null; $("spinBtn").textContent = "360 View"; return; }
  $("spinBtn").textContent = "Stop 360";
  spinTimer = setInterval(() => setImage((currentImage + 1) % currentProduct.images.length), 650);
}

function setupZoom() {
  const card = document.querySelector(".main-image-card");
  const image = $("mainImage");
  const lens = $("zoomLens");
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    image.style.transformOrigin = `${x}% ${y}%`;
    lens.style.left = `${event.clientX - rect.left - 65}px`;
    lens.style.top = `${event.clientY - rect.top - 65}px`;
    card.classList.add("zooming");
  });
  card.addEventListener("mouseleave", () => card.classList.remove("zooming"));
}

function setupSwipe(element) {
  let startX = 0;
  element.addEventListener("touchstart", (event) => { startX = event.touches[0].clientX; }, { passive: true });
  element.addEventListener("touchend", (event) => {
    const diff = event.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 45) setImage(diff < 0 ? (currentImage + 1) % currentProduct.images.length : (currentImage - 1 + currentProduct.images.length) % currentProduct.images.length);
  }, { passive: true });
}

function cancelOrder() {
  if (!activeOrder) return;
  if (trackingIndex >= 5) { toast("Cancellation is closed once the order is nearly delivered."); return; }
  clearInterval(trackingTimer);
  activeOrder.status = "Cancelled";
  $("trackingStatus").textContent = "Order cancelled";
  $("trackingMessage").textContent = "The simulated order was cancelled. No real order existed.";
  $("cancelOrder").disabled = true;
  renderOrders();
}

function starText(rating) { return Array.from({ length: 5 }, (_, i) => i < Math.round(rating) ? "★" : "☆").join(""); }

function deliveryWindowText() {
  const date = new Date();
  date.setDate(date.getDate() + rand(1, 3));
  return `${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} between 2:00 PM-5:00 PM`;
}

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2400);
}

init();
