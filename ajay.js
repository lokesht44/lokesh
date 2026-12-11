import * as THREE from 'three';
import { RoundedBoxGeometry } from
'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js';

// ==================================
// 1. PRODUCT DATABASE
// ==================================

const products = [
  {
    id: 1,
    name: 'Neon Runner X',
    category: 'Sports',
    price: 2499,
    color: '#b5ff00',
    icon: '👟',
    description: 'Premium sports sneaker with modern design and everyday comfort.'
  },
  {
    id: 2,
    name: 'Urban Street Pro',
    category: 'Sneakers',
    price: 1999,
    color: '#eeeeee',
    icon: '👟',
    description: 'Stylish streetwear sneakers for your everyday lifestyle.'
  },
  {
    id: 3,
    name: 'Black Beast',
    category: 'Casual',
    price: 2899,
    color: '#292929',
    icon: '👞',
    description: 'Elegant black footwear with a premium finish.'
  },
  {
    id: 4,
    name: 'Flash Runner',
    category: 'Sports',
    price: 2199,
    color: '#ff5b20',
    icon: '👟',
    description: 'Lightweight performance-inspired footwear.'
  },
  {
    id: 5,
    name: 'Classic White',
    category: 'Casual',
    price: 1799,
    color: '#dddddd',
    icon: '👟',
    description: 'Clean minimal white sneakers for every occasion.'
  },
  {
    id: 6,
    name: 'Night Rider',
    category: 'Sneakers',
    price: 2699,
    color: '#536c9c',
    icon: '👟',
    description: 'Bold modern sneakers with a sporty silhouette.'
  }
];

// ==================================
// 2. LOCAL STORAGE
// ==================================

let cart = JSON.parse(localStorage.getItem('ajayCart')) || [];
let wishlist = JSON.parse(localStorage.getItem('ajayWishlist')) || [];
let selectedProduct = null;

function saveData() {
  localStorage.setItem('ajayCart', JSON.stringify(cart));
  localStorage.setItem('ajayWishlist', JSON.stringify(wishlist));
}

// ==================================
// 3. PRODUCT DISPLAY
// ==================================

const productGrid = document.getElementById('productGrid');

function renderProducts() {
  const search = document.getElementById('searchInput')
    .value.toLowerCase();

  const category = document.getElementById('categoryFilter').value;

  const filtered = products.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(search);
    const matchCategory = category === 'All' ||
      product.category === category;

    return matchSearch && matchCategory;
  });

  productGrid.innerHTML = '';

  if (!filtered.length) {
    productGrid.innerHTML = '<p>No shoes found.</p>';
    return;
  }

  filtered.forEach(product => {
    const wished = wishlist.includes(product.id);

    productGrid.innerHTML += `
      <article class="product-card">

        <div class="product-art"
          onclick="openProduct(${product.id})">
          <span>${product.icon}</span>
        </div>

        <div class="product-info">
          <h3>${product.name}</h3>
          <p>${product.category} Collection</p>

          <div class="product-bottom">
            <strong>₹${product.price.toLocaleString('en-IN')}</strong>
            <button onclick="openProduct(${product.id})">
              VIEW 3D
            </button>
          </div>

          <button class="wish-btn"
            onclick="toggleWishlist(${product.id})">
            ${wished ? '♥ Added to Wishlist' : '♡ Add Wishlist'}
          </button>
        </div>

      </article>
    `;
  });

  updateCounts();
}

// ==================================
// 4. SEARCH AND FILTER
// ==================================

document.getElementById('searchInput')
  .addEventListener('input', renderProducts);

document.getElementById('categoryFilter')
  .addEventListener('change', renderProducts);

// ==================================
// 5. 3D SHOE ENGINE
// ==================================

let scene, camera, renderer, shoe;
let animationId = null;
let dragging = false;
let previousX = 0;
let previousY = 0;
let zoom = 5;

function createShoe(color) {

  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.45,
    metalness: 0.08
  });

  const soleMaterial = new THREE.MeshStandardMaterial({
    color: 0xdce4d9,
    roughness: 0.8
  });

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x151a16,
    roughness: 0.6
  });

  // Shoe sole
  const sole = new THREE.Mesh(
    new RoundedBoxGeometry(2.9, 0.3, 1.1, 5, 0.12),
    soleMaterial
  );

  sole.position.y = 0.18;
  group.add(sole);

  // Main shoe body
  const upper = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 32),
    material
  );

  upper.scale.set(1.25, 0.48, 0.48);
  upper.position.set(-0.05, 0.65, 0);
  group.add(upper);

  // Toe section
  const toe = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    material
  );

  toe.scale.set(0.65, 0.3, 0.47);
  toe.position.set(0.85, 0.48, 0);
  group.add(toe);

  // Heel section
  const heel = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    darkMaterial
  );

  heel.scale.set(0.35, 0.43, 0.43);
  heel.position.set(-1.05, 0.55, 0);
  group.add(heel);

  // Tongue
  const tongue = new THREE.Mesh(
    new RoundedBoxGeometry(0.85, 0.12, 0.38, 4, 0.05),
    darkMaterial
  );

  tongue.position.set(-0.1, 0.98, 0);
  tongue.rotation.z = -0.12;
  group.add(tongue);

  // Shoe laces
  for (let i = 0; i < 4; i++) {

    const lace = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.045, 0.07),
      soleMaterial
    );

    lace.position.set(0.35 - i * 0.19, 0.94, 0);
    lace.rotation.z = -0.1;
    group.add(lace);
  }

  // Neon side stripe
  const stripe = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.055, 0.035, 3, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0xb5ff00,
      emissive: 0x385c00,
      emissiveIntensity: 0.7
    })
  );

  stripe.position.set(-0.05, 0.65, 0.47);
  group.add(stripe);

  return group;
}

function init3D(color) {

  const canvas = document.getElementById('shoeCanvas');

  if (renderer) {
    cancelAnimationFrame(animationId);
    renderer.dispose();
    renderer = null;
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#111713');

  camera = new THREE.PerspectiveCamera(
    45, 1, 0.1, 100
  );

  camera.position.set(3.5, 2.8, zoom);
  camera.lookAt(0, 0.5, 0);

  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const ambient = new THREE.AmbientLight(0xffffff, 2);
  scene.add(ambient);

  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(3, 5, 4);
  scene.add(light);

  const greenLight = new THREE.PointLight(
    0xb5ff00, 20, 10
  );

  greenLight.position.set(-3, 2, 2);
  scene.add(greenLight);

  shoe = createShoe(color);
  shoe.rotation.y = -0.3;
  scene.add(shoe);

  // Floor
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3, 64),
    new THREE.MeshStandardMaterial({
      color: 0x172017,
      roughness: 0.9
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  scene.add(floor);

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  resize();

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function animate() {
    animationId = requestAnimationFrame(animate);

    if (!dragging && shoe) {
      shoe.rotation.y += 0.004;
    }

    renderer.render(scene, camera);
  }

  animate();
}

// ==================================
// 6. DRAG AND ZOOM
// ==================================

const canvas = document.getElementById('shoeCanvas');

canvas.addEventListener('pointerdown', e => {
  dragging = true;
  previousX = e.clientX;
  previousY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', e => {

  if (!dragging || !shoe) return;

  const deltaX = e.clientX - previousX;
  const deltaY = e.clientY - previousY;

  shoe.rotation.y += deltaX * 0.012;
  shoe.rotation.x += deltaY * 0.008;

  previousX = e.clientX;
  previousY = e.clientY;
});

canvas.addEventListener('pointerup', () => {
  dragging = false;
});

canvas.addEventListener('pointercancel', () => {
  dragging = false;
});

canvas.addEventListener('wheel', e => {
  e.preventDefault();

  zoom = THREE.MathUtils.clamp(
    zoom + e.deltaY * 0.005,
    3.5,
    8
  );

  camera.position.set(3.5, 2.8, zoom);
}, { passive: false });

// ==================================
// 7. PRODUCT DETAILS MODAL
// ==================================

const modal = document.getElementById('productModal');

window.openProduct = function(id) {

  selectedProduct = products.find(p => p.id === id);

  if (!selectedProduct) return;

  document.getElementById('modalName').textContent =
    selectedProduct.name;

  document.getElementById('modalPrice').textContent =
    '₹' + selectedProduct.price.toLocaleString('en-IN');

  document.getElementById('modalDescription').textContent =
    selectedProduct.description;

  modal.classList.add('active');

  zoom = 5;

  setTimeout(() => {
    init3D(selectedProduct.color);
  }, 100);
};

document.getElementById('closeModal').onclick = () => {
  modal.classList.remove('active');

  if (animationId) {
    cancelAnimationFrame(animationId);
  }
};

modal.addEventListener('click', e => {
  if (e.target === modal) {
    modal.classList.remove('active');
    if (animationId) cancelAnimationFrame(animationId);
  }
});

// ==================================
// 8. SHOPPING CART
// ==================================

function addToCart(product, size) {

  const existing = cart.find(
    item => item.id === product.id && item.size === size
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      size,
      quantity: 1
    });
  }

  saveData();
  updateCart();
  showToast('Product added to your bag!');
}

document.getElementById('modalAdd').onclick = () => {

  if (!selectedProduct) return;

  const size = document.getElementById('shoeSize').value;

  addToCart(selectedProduct, size);

  modal.classList.remove('active');

  if (animationId) cancelAnimationFrame(animationId);
};

function updateCart() {

  const container = document.getElementById('cartItems');

  container.innerHTML = '';

  let total = 0;

  cart.forEach((item, index) => {

    total += item.price * item.quantity;

    container.innerHTML += `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <p>Size: ${item.size} | Qty: ${item.quantity}</p>
          <p>₹${item.price * item.quantity}</p>
        </div>

        <button onclick="removeCart(${index})">
          Remove
        </button>
      </div>
    `;
  });

  if (!cart.length) {
    container.innerHTML = '<p>Your bag is empty.</p>';
  }

  document.getElementById('cartTotal').textContent =
    '₹' + total.toLocaleString('en-IN');

  updateCounts();
}

window.removeCart = function(index) {
  cart.splice(index, 1);
  saveData();
  updateCart();
};

// ==================================
// 9. WISHLIST
// ==================================

window.toggleWishlist = function(id) {

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast('Removed from wishlist');
  } else {
    wishlist.push(id);
    showToast('Added to wishlist!');
  }

  saveData();
  renderProducts();
};

document.getElementById('wishlistBtn').onclick = () => {

  const items = products.filter(
    p => wishlist.includes(p.id)
  );

  if (!items.length) {
    showToast('Your wishlist is empty');
    return;
  }

  document.getElementById('searchInput').value = '';

  document.getElementById('categoryFilter').value = 'All';

  productGrid.scrollIntoView({ behavior: 'smooth' });

  productGrid.innerHTML = '';

  items.forEach(product => {

    productGrid.innerHTML += `
      <article class="product-card">
        <div class="product-art"
          onclick="openProduct(${product.id})">
          <span>${product.icon}</span>
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          <div class="product-bottom">
            <strong>₹${product.price}</strong>
            <button onclick="openProduct(${product.id})">
              VIEW 3D
            </button>
          </div>
        </div>
      </article>
    `;
  });
};

// ==================================
// 10. CART OPEN/CLOSE
// ==================================

const cartPanel = document.getElementById('cartPanel');

document.getElementById('cartBtn').onclick = () => {
  cartPanel.classList.add('active');
};

document.getElementById('closeCart').onclick = () => {
  cartPanel.classList.remove('active');
};

// ==================================
// 11. WHATSAPP CHECKOUT
// ==================================

document.getElementById('checkoutBtn').onclick = () => {

  if (!cart.length) {
    showToast('Your bag is empty!');
    return;
  }

  // Replace with your WhatsApp business number.
  // Country code included, without + or spaces.
  const phone = '91XXXXXXXXXX';

  const lines = cart.map(item =>
    `${item.name} | Size ${item.size} | Qty ${item.quantity} | ₹${item.price * item.quantity}`
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const message =
    `Hello AJAY FOOTWEAR! I want to order:\n\n` +
    lines.join('\n') +
    `\n\nTotal: ₹${total}\nPlease confirm my order.`;

  const url =
    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  window.open(url, '_blank');
};

// ==================================
// 12. COUNTS AND TOAST
// ==================================

function updateCounts() {

  document.getElementById('cartCount').textContent =
    cart.reduce((sum, item) => sum + item.quantity, 0);

  document.getElementById('wishCount').textContent =
    wishlist.length;
}

function showToast(message) {

  const toast = document.getElementById('toast');

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2200);
}

// ==================================
// 13. INITIALIZE WEBSITE
// ==================================

renderProducts();
updateCart();
updateCounts();
