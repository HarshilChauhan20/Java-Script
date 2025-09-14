document.addEventListener('DOMContentLoaded', () => {
        const products = [
            { id: 1, name: "Wireless Headphones", price: 99.99, category: "Electronics", image: "https://placehold.co/400x400/3b82f6/ffffff?text=Headphones" },
            { id: 2, name: "Leather Backpack", price: 129.50, category: "Fashion", image: "https://placehold.co/400x400/8b5cf6/ffffff?text=Backpack" },
            { id: 3, name: "Smart Watch", price: 199.00, category: "Electronics", image: "https://placehold.co/400x400/10b981/ffffff?text=Watch" },
            { id: 4, name: "Denim Jacket", price: 85.00, category: "Fashion", image: "https://placehold.co/400x400/ef4444/ffffff?text=Jacket" },
            { id: 5, name: "Coffee Maker", price: 75.25, category: "Home Goods", image: "https://placehold.co/400x400/f97316/ffffff?text=Coffee" },
            { id: 6, name: "Bluetooth Speaker", price: 49.99, category: "Electronics", image: "https://placehold.co/400x400/3b82f6/ffffff?text=Speaker" },
            { id: 7, name: "Yoga Mat", price: 30.00, category: "Sports", image: "https://placehold.co/400x400/14b8a6/ffffff?text=Yoga+Mat" },
            { id: 8, name: "Throw Pillow Set", price: 45.50, category: "Home Goods", image: "https://placehold.co/400x400/f97316/ffffff?text=Pillows" },
            { id: 9, name: "Running Shoes", price: 110.00, category: "Sports", image: "https://placehold.co/400x400/14b8a6/ffffff?text=Shoes" },
        ];

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        let currentFilters = { category: 'all', sort: 'default' };

        const productGrid = document.getElementById('product-grid');
        const categoryFiltersContainer = document.getElementById('category-filters');
        const sortFilter = document.getElementById('sort-filter');
        const cartButton = document.getElementById('cart-button');
        const cartModal = document.getElementById('cart-modal');
        const cartContent = document.getElementById('cart-content');
        const cartCount = document.getElementById('cart-count');
        const mainHeader = document.getElementById('main-header');

        const TAX_RATE = 0.05;
        const SHIPPING_FEE = 5.00;

        // --- Core Functions ---
        // (renderProducts, renderCategories, addToCart remain largely the same)
        const renderProducts = (showSkeleton = true) => {
            if (showSkeleton) {
                productGrid.innerHTML = Array(6).fill(0).map(() => `
                    <div class="skeleton-card">
                        <div class="w-full h-56 shimmer"></div>
                        <div class="p-4 space-y-3">
                            <div class="w-3/4 h-5 rounded shimmer"></div>
                            <div class="w-1/2 h-4 rounded shimmer"></div>
                            <div class="flex justify-between items-center pt-2">
                                <div class="w-1/3 h-6 rounded shimmer"></div>
                                <div class="w-1/4 h-8 rounded shimmer"></div>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
            setTimeout(() => {
                productGrid.innerHTML = '';
                let filteredProducts = [...products];
                if (currentFilters.category !== 'all') filteredProducts = filteredProducts.filter(p => p.category === currentFilters.category);
                if (currentFilters.sort === 'low-to-high') filteredProducts.sort((a, b) => a.price - b.price);
                if (currentFilters.sort === 'high-to-low') filteredProducts.sort((a, b) => b.price - a.price);
                filteredProducts.forEach(product => {
                    const productCard = document.createElement('div');
                    productCard.className = 'product-card bg-white rounded-lg shadow-md overflow-hidden';
                    productCard.innerHTML = `
                        <div class="product-card-inner">
                            <img src="${product.image}" alt="${product.name}" class="w-full h-56 object-cover product-image">
                            <div class="p-4 flex flex-col">
                                <h3 class="text-lg font-semibold text-gray-800">${product.name}</h3>
                                <p class="text-gray-500 text-sm">${product.category}</p>
                                <div class="flex items-center justify-between mt-4 pt-4">
                                    <span class="text-xl font-bold text-gray-900">$${product.price.toFixed(2)}</span>
                                    <button data-product-id="${product.id}" class="add-to-cart-btn bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">Add to Cart</button>
                                </div>
                            </div>
                        </div>
                    `;
                    productGrid.appendChild(productCard);
                });
            }, showSkeleton ? 1000 : 0);
        };
        const renderCategories = () => {
            const categories = ['all', ...new Set(products.map(p => p.category))];
            categoryFiltersContainer.innerHTML = categories.map(category => `
                <button class="category-filter-btn ${category === 'all' ? 'active' : ''}" data-category="${category}">
                    ${category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
            `).join('');
        };
        const addToCart = (productId, button) => {
            const productCard = button.closest('.product-card');
            const productImage = productCard.querySelector('.product-image');
            const imageRect = productImage.getBoundingClientRect();
            const cartRect = cartButton.getBoundingClientRect();

            const flyingImage = document.createElement('img');
            flyingImage.src = productImage.src;
            flyingImage.className = 'fly-image';
            Object.assign(flyingImage.style, { left: `${imageRect.left}px`, top: `${imageRect.top}px`, width: `${imageRect.width}px`, height: `${imageRect.height}px`});
            document.body.appendChild(flyingImage);
            
            requestAnimationFrame(() => {
                 Object.assign(flyingImage.style, { left: `${cartRect.left + cartRect.width / 2}px`, top: `${cartRect.top + cartRect.height / 2}px`, width: '0px', height: '0px', opacity: '0.5' });
            });

            flyingImage.addEventListener('transitionend', () => {
                flyingImage.remove();
                cartCount.classList.add('animate-pop');
                cartCount.addEventListener('animationend', () => cartCount.classList.remove('animate-pop'), { once: true });
            }, { once: true });

            const existingItem = cart.find(item => item.id === productId);
            if (existingItem) existingItem.quantity++; else cart.push({ id: productId, quantity: 1 });
            updateCartState();
        };

        // --- NEW: Checkout & Cart Rendering Logic ---
        
        const renderCart = () => {
            const subtotal = cart.reduce((sum, item) => sum + (products.find(p => p.id === item.id).price * item.quantity), 0);
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

            cartContent.innerHTML = `
                <div class="flex items-center justify-between p-4 border-b">
                    <h2 class="text-2xl font-bold text-gray-800">Your Cart (${totalItems})</h2>
                    <button id="close-cart-button" class="text-gray-500 hover:text-gray-800 text-3xl leading-none">&times;</button>
                </div>
                <div class="flex-1 overflow-y-auto p-4">
                    ${cart.length === 0 ? '<p class="text-gray-500 text-center py-8">Your cart is empty.</p>' : cart.map(item => {
                        const product = products.find(p => p.id === item.id);
                        return `
                        <div class="flex items-center justify-between py-4 border-b" data-id="${item.id}">
                            <div class="flex items-center gap-4"><img src="${product.image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-md"><div><h4 class="font-semibold">${product.name}</h4><p class="text-sm text-gray-500">$${product.price.toFixed(2)}</p></div></div>
                            <div class="flex items-center gap-4"><div class="flex items-center border rounded-md"><button class="quantity-change px-2 py-1" data-id="${item.id}" data-change="-1">-</button><span class="px-3 text-sm">${item.quantity}</span><button class="quantity-change px-2 py-1" data-id="${item.id}" data-change="1">+</button></div><button class="remove-item text-red-500 hover:text-red-700" data-id="${item.id}"><svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button></div>
                        </div>`;
                    }).join('')}
                </div>
                ${cart.length > 0 ? `<div class="p-4 border-t bg-gray-50"><div class="flex justify-between items-center text-lg font-bold"><span>Subtotal</span><span id="cart-subtotal">$${subtotal.toFixed(2)}</span></div><button id="checkout-btn" class="w-full bg-indigo-600 text-white py-3 rounded-lg mt-4 hover:bg-indigo-700 transition-colors">Proceed to Checkout</button></div>` : ''}
            `;
            updateCartState();
        };

        const renderCheckoutView = () => {
            const subtotal = cart.reduce((sum, item) => sum + (products.find(p => p.id === item.id).price * item.quantity), 0);
            const taxes = subtotal * TAX_RATE;
            const total = subtotal + taxes + SHIPPING_FEE;

            cartContent.innerHTML = `
                <div class="flex items-center justify-between p-4 border-b"><h2 class="text-2xl font-bold text-gray-800">Checkout</h2><button id="back-to-cart-btn" class="text-sm text-indigo-600 hover:underline">Back to Cart</button></div>
                <div class="flex-1 overflow-y-auto p-4 space-y-6">
                    <div></div>
                    <div><h3 class="font-bold text-lg mb-2">Order Summary</h3>
                        <div class="bg-gray-50 p-4 rounded-lg">
                            ${cart.map(item => { const p = products.find(prod => prod.id === item.id); return `<div class="flex justify-between items-center text-sm mb-2"><span class="text-gray-600">${p.name} (x${item.quantity})</span><span class="font-medium">$${(p.price * item.quantity).toFixed(2)}</span></div>`; }).join('')}
                            <div class="border-t pt-4 mt-4 space-y-2">
                                <div class="flex justify-between text-sm"><span class="text-gray-600">Subtotal</span><span class="font-medium">$${subtotal.toFixed(2)}</span></div>
                                <div class="flex justify-between text-sm"><span class="text-gray-600">Taxes (5%)</span><span class="font-medium">$${taxes.toFixed(2)}</span></div>
                                <div class="flex justify-between text-sm"><span class="text-gray-600">Shipping</span><span class="font-medium">$${SHIPPING_FEE.toFixed(2)}</span></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="p-4 border-t bg-gray-50"><div class="flex justify-between items-center text-xl font-bold mb-4"><span>Grand Total</span><span>$${total.toFixed(2)}</span></div><button id="confirm-purchase-btn" class="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors">Confirm Purchase</button></div>
            `;
        };

        const renderConfirmationView = () => {
            const orderNumber = Math.random().toString(36).substr(2, 9).toUpperCase();
            cartContent.innerHTML = `
                <div class="flex items-center justify-between p-4 border-b"><h2 class="text-2xl font-bold text-gray-800">Order Confirmed!</h2></div>
                <div class="flex-1 p-8 flex flex-col items-center justify-center text-center">
                    <svg class="w-16 h-16 text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <h3 class="text-xl font-bold">Thank you for your purchase!</h3>
                    <p class="text-gray-600 mt-2">Your order number is <span class="font-mono bg-gray-200 text-gray-800 py-1 px-2 rounded">${orderNumber}</span>.</p>
                    <p class="text-gray-500 mt-1">A confirmation email has been sent.</p>
                </div>
                <div class="p-4 border-t bg-gray-50"><button id="continue-shopping-btn" class="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors">Continue Shopping</button></div>
            `;
        };

        // --- State & Event Management ---
        const updateCartState = () => {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            const subtotalEl = document.getElementById('cart-subtotal');
            if (subtotalEl) {
                subtotalEl.classList.add('animate-flash');
                subtotalEl.addEventListener('animationend', () => subtotalEl.classList.remove('animate-flash'), { once: true });
            }
            localStorage.setItem('cart', JSON.stringify(cart));
        };
        
        const handleCartActions = (e) => {
            const target = e.target;
            const id = parseInt(target.dataset.id);

            if (target.matches('.quantity-change')) {
                const item = cart.find(i => i.id === id);
                if (item) {
                    item.quantity += parseInt(target.dataset.change);
                    if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
                }
                renderCart();
            } else if (target.matches('.remove-item, .remove-item *')) {
                cart = cart.filter(i => i.id !== id);
                renderCart();
            } else if (target.matches('#close-cart-button, #continue-shopping-btn')) {
                toggleCart(false);
            } else if (target.matches('#checkout-btn')) {
                renderCheckoutView();
            } else if (target.matches('#back-to-cart-btn')) {
                renderCart();
            } else if (target.matches('#confirm-purchase-btn')) {
                renderConfirmationView();
                cart = [];
                updateCartState();
            }
        };

        const toggleCart = (show) => {
            if (show) {
                renderCart();
                cartModal.classList.remove('invisible', 'opacity-0');
                cartContent.classList.remove('translate-x-full');
            } else {
                cartModal.classList.add('opacity-0');
                cartModal.addEventListener('transitionend', () => cartModal.classList.add('invisible'), { once: true });
                cartContent.classList.add('translate-x-full');
            }
        };

        // --- Event Listeners ---
        window.addEventListener('scroll', () => mainHeader.classList.toggle('scrolled', window.scrollY > 20));
        productGrid.addEventListener('click', e => { if (e.target.classList.contains('add-to-cart-btn')) addToCart(parseInt(e.target.dataset.productId), e.target) });
        categoryFiltersContainer.addEventListener('click', e => {
            if (e.target.matches('.category-filter-btn')) {
                document.querySelector('.category-filter-btn.active').classList.remove('active');
                e.target.classList.add('active');
                currentFilters.category = e.target.dataset.category;
                renderProducts(false);
            }
        });
        sortFilter.addEventListener('change', () => { currentFilters.sort = sortFilter.value; renderProducts(false); });
        cartButton.addEventListener('click', () => toggleCart(true));
        cartModal.addEventListener('click', e => e.target === cartModal && toggleCart(false));
        cartContent.addEventListener('click', handleCartActions);

        // --- Initial Load ---
        renderCategories();
        renderProducts();
        updateCartState();
    });