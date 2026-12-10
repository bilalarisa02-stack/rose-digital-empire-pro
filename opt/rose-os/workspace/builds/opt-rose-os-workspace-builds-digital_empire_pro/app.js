/* ROSE Digital Empire Application Logic & Interactive State */

const products = [
    {
        id: 1,
        title: "ROSE AI Autonomous Engine v4.2",
        category: "AI Agents",
        price: 299,
        image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
        description: "Production-ready neural worker with vector DB, RAG integration, and automated task execution."
    },
    {
        id: 2,
        title: "Next.js Enterprise SaaS Boilerplate",
        category: "Boilerplates",
        price: 199,
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop",
        description: "Complete auth, Stripe/Crypto billing, Prisma ORM, and Tailwind dashboard setup."
    },
    {
        id: 3,
        title: "Rose Ultra Design System (Figma + Tailwind)",
        category: "Design Systems",
        price: 149,
        image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop",
        description: "Over 200+ dark-mode components meticulously crafted for high-conversion web apps."
    },
    {
        id: 4,
        title: "Autonomous Trading Bot Core",
        category: "AI Agents",
        price: 349,
        image: "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=800&auto=format&fit=crop",
        description: "Algorithmic trading daemon with risk management guards and multi-exchange API connectors."
    },
    {
        id: 5,
        title: "Node.js Microservices Boilerplate",
        category: "Boilerplates",
        price: 129,
        image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop",
        description: "Distributed event-driven microservices architecture with gRPC and Redis caching."
    },
    {
        id: 6,
        title: "Cyberpunk UI Component Library",
        category: "Design Systems",
        price: 99,
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800&auto=format&fit=crop",
        description: "Futuristic glassmorphism shaders, neon glows, and cyberpunk interactive elements."
    }
];

let cart = [];
let currentCurrency = 'USD';
let currencyRates = { USD: 1, EUR: 0.92, USDT: 1 };
let currencySymbols = { USD: '$', EUR: '€', USDT: 'USDT ' };
let discountApplied = false;

document.addEventListener('DOMContentLoaded', () => {
    renderProducts('all');
    setupEventListeners();
    initGSAPAnimations();
});

function renderProducts(category) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const filtered = category === 'all' ? products : products.filter(p => p.category === category);

    grid.innerHTML = filtered.map(p => {
        const convertedPrice = (p.price * currencyRates[currentCurrency]).toFixed(2);
        const symbol = currencySymbols[currentCurrency];
        return `
            <div class="bg-surface border border-white/10 rounded-3xl overflow-hidden flex flex-col justify-between group hover:border-roseGold-500/50 transition duration-300">
                <div>
                    <div class="aspect-video overflow-hidden relative">
                        <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                        <span class="absolute top-4 left-4 bg-obsidian/80 backdrop-blur-md text-roseGold-400 text-xs px-3 py-1 rounded-full font-semibold border border-white/10">${p.category}</span>
                    </div>
                    <div class="p-6 space-y-3">
                        <h3 class="font-display text-xl font-bold text-white group-hover:text-roseGold-300 transition">${p.title}</h3>
                        <p class="text-slate-400 text-sm leading-relaxed">${p.description}</p>
                    </div>
                </div>
                <div class="p-6 pt-0 flex items-center justify-between">
                    <div>
                        <div class="text-xs text-slate-500">Instant License</div>
                        <div class="font-display text-2xl font-extrabold text-white">${symbol}${convertedPrice}</div>
                    </div>
                    <button onclick="addToCart(${p.id})" class="px-4 py-3 rounded-xl bg-surface hover:bg-roseGold-500 border border-white/10 hover:border-roseGold-500 text-white font-semibold text-xs transition flex items-center gap-2">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function setupEventListeners() {
    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => {
                b.classList.remove('bg-roseGold-500', 'text-white', 'shadow-md');
                b.classList.add('bg-surface', 'text-slate-300');
            });
            e.target.classList.remove('bg-surface', 'text-slate-300');
            e.target.classList.add('bg-roseGold-500', 'text-white', 'shadow-md');
            renderProducts(e.target.getAttribute('data-category'));
        });
    });

    // Cart modal toggles
    const cartModal = document.getElementById('cart-modal');
    const openCartBtn = document.getElementById('open-cart');
    const closeCartBtn = document.getElementById('close-cart');
    const cartBackdrop = document.getElementById('cart-backdrop');

    if (openCartBtn) openCartBtn.addEventListener('click', () => cartModal.classList.remove('hidden'));
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => cartModal.classList.add('hidden'));
    if (cartBackdrop) cartBackdrop.addEventListener('click', () => cartModal.classList.add('hidden'));

    // Payment modal toggles
    const paymentModal = document.getElementById('payment-modal');
    const closePaymentBtn = document.getElementById('close-payment');
    const paymentBackdrop = document.getElementById('payment-backdrop');
    const proceedCheckoutBtn = document.getElementById('proceed-checkout');

    if (proceedCheckoutBtn) {
        proceedCheckoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Your cart is empty.');
                return;
            }
            cartModal.classList.add('hidden');
            paymentModal.classList.remove('hidden');
            updatePaymentTotal();
        });
    }

    if (closePaymentBtn) closePaymentBtn.addEventListener('click', () => paymentModal.classList.add('hidden'));
    if (paymentBackdrop) paymentBackdrop.addEventListener('click', () => paymentModal.classList.add('hidden'));

    // Currency selector
    const currencySelector = document.getElementById('currency-selector');
    if (currencySelector) {
        currencySelector.addEventListener('change', (e) => {
            currentCurrency = e.target.value;
            renderProducts(document.querySelector('.filter-btn.bg-roseGold-500')?.getAttribute('data-category') || 'all');
            updateCartUI();
        });
    }

    // Promo code
    const applyPromoBtn = document.getElementById('apply-promo');
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', () => {
            const code = document.getElementById('promo-input').value.trim().toUpperCase();
            if (code === 'ROSEVIP') {
                discountApplied = true;
                alert('VIP 20% discount applied successfully!');
                updateCartUI();
            } else {
                alert('Invalid promo code. Use ROSEVIP for 20% off.');
            }
        });
    }

    // Mobile menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    updateCartUI();
    
    // Open cart automatically on add
    document.getElementById('cart-modal').classList.remove('hidden');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateCartUI() {
    const badge = document.getElementById('cart-badge');
    const itemsContainer = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal');

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (badge) badge.innerText = totalItems;

    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    if (discountApplied) subtotal *= 0.8;

    const symbol = currencySymbols[currentCurrency];
    const convertedSubtotal = (subtotal * currencyRates[currentCurrency]).toFixed(2);

    if (subtotalEl) subtotalEl.innerText = `${symbol}${convertedSubtotal}`;

    if (itemsContainer) {
        if (cart.length === 0) {
            itemsContainer.innerHTML = `<p class="text-slate-400 text-sm text-center py-8">Your cart is currently empty.</p>`;
            return;
        }

        itemsContainer.innerHTML = cart.map(item => {
            const itemPrice = (item.price * currencyRates[currentCurrency]).toFixed(2);
            return `
                <div class="bg-obsidian p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                    <div>
                        <h4 class="font-semibold text-white text-sm">${item.title}</h4>
                        <div class="text-xs text-slate-400 mt-1">Qty: ${item.qty} &bull; ${symbol}${itemPrice} each</div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" class="text-slate-400 hover:text-roseGold-400 p-2">
                        <i class="fa-solid fa-trash text-sm"></i>
                    </button>
                </div>
            `;
        }).join('');
    }
}

function quickBuy(title, priceUSD) {
    cart = [{ id: 999, title, category: 'VIP Bundle', price: priceUSD, qty: 1, image: '' }];
    updateCartUI();
    document.getElementById('payment-modal').classList.remove('hidden');
    updatePaymentTotal();
}

function updatePaymentTotal() {
    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    if (discountApplied) subtotal *= 0.8;
    const symbol = currencySymbols[currentCurrency];
    const converted = (subtotal * currencyRates[currentCurrency]).toFixed(2);
    const totalEl = document.getElementById('payment-total-amount');
    if (totalEl) totalEl.innerText = `${symbol}${converted}`;
}

function copyPayInfo(text, label) {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard: ${text}`);
}

function confirmOrderSuccess() {
    document.getElementById('payment-modal').classList.add('hidden');
    document.getElementById('success-modal').classList.remove('hidden');
}

function initGSAPAnimations() {
    if (typeof gsap === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    gsap.from('nav', {
        y: -50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    });

    gsap.from('section > div', {
        scrollTrigger: {
            trigger: 'section',
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
    });
}
