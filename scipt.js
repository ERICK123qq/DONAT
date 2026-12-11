
const products = [
    {
        id: 1,
        name: "Donat Cokelat",
        price: 10000,
        image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500"
    },
    {
        id: 2,
        name: "Donat Strawberry",
        price: 12000,
        image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500"
    },
    {
        id: 3,
        name: "Donat Sprinkle",
        price: 10000,
        image: "https://images.unsplash.com/photo-1527515545081-5db817172677?w=500"
    },
    {
        id: 4,
        name: "Donat Oreo",
        price: 15000,
        image: "https://images.unsplash.com/photo-1533910534207-90f31029a78e?w=500"
    },
    {
        id: 5,
        name: "Donat Vanilla",
        price: 12000,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"
    },
    {
        id: 6,
        name: "Donat Keju",
        price: 13000,
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500"
    }
];

let cart = [];

const rupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number);
};

// Menampilkan produk
function displayProducts() {
    const container = document.getElementById("product-list");

    container.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p class="price">${rupiah(product.price)}</p>
            <button class="add-btn" onclick="addToCart(${product.id})">
                + Tambah ke Keranjang
            </button>
        </div>
    `).join("");
}

// Tambah produk
function addToCart(id) {
    const product = products.find(item => item.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
}

// Hapus produk
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// Update keranjang
function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;
    document.getElementById("total").textContent = rupiah(total);

    cartItems.innerHTML = cart.length
        ? cart.map(item => `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong>
                    <p>${rupiah(item.price)} x ${item.quantity}</p>
                </div>
                <button onclick="removeFromCart(${item.id})">
                    Hapus
                </button>
            </div>
        `).join("")
        : "<p>Keranjang masih kosong 🍩</p>";
}

// Buka tutup keranjang
function toggleCart() {
    const cartElement = document.getElementById("cart");

    cartElement.style.display =
        cartElement.style.display === "flex" ? "none" : "flex";
}

// Checkout WhatsApp
function checkout() {
    if (cart.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const phone = "6281234567890";

    let message = "Halo Donatku! Saya ingin memesan:\n\n";

    cart.forEach(item => {
        message += `${item.name} x ${item.quantity} = ${rupiah(item.price * item.quantity)}\n`;
    });

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    message += `\nTotal: ${rupiah(total)}`;
    message += "\n\nMohon konfirmasi pesanan saya. Terima kasih!";

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");
}

// Jalankan website
displayProducts();
updateCart();
