
// ===============================
// KONFIGURASI SUPABASE
// ===============================

const SUPABASE_URL = "https://zwpiskdhzkvdcbzcuudp.supabase.co;
const SUPABASE_KEY = "sb_publishable_N2DsP8DFoWwKxEJHe20-2Q_wdQ3QVo6;

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let products = [];
let cart = [];

const rupiah = (number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number);


// ===============================
// AMBIL PRODUK DARI SUPABASE
// ===============================

async function loadProducts() {
    const container = document.getElementById("product-list");

    container.innerHTML = "<p>Memuat produk...</p>";

    const { data, error } = await supabaseClient
        .from("products")
        .select("id, name, price, image")
        .eq("is_active", true)
        .order("created_at", { ascending: true });

    if (error) {
        console.error(error);
        container.innerHTML = "<p>Gagal memuat produk.</p>";
        return;
    }

    products = data || [];
    displayProducts();
}


// ===============================
// TAMPILKAN PRODUK
// ===============================

function displayProducts() {
    const container = document.getElementById("product-list");

    container.innerHTML = products.map(product => `
        <div class="product-card">
            <img
                src="${escapeHTML(product.image || "")}"
                alt="${escapeHTML(product.name)}"
            >
            <h3>${escapeHTML(product.name)}</h3>
            <p class="price">${rupiah(product.price)}</p>
            <button class="add-btn"
                onclick="addToCart('${product.id}')">
                + Tambah ke Keranjang
            </button>
        </div>
    `).join("");
}


// ===============================
// AMANKAN TEKS HTML
// ===============================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// ===============================
// KERANJANG
// ===============================

function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    updateCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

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
                    <strong>${escapeHTML(item.name)}</strong>
                    <p>${rupiah(item.price)} x ${item.quantity}</p>
                </div>
                <button onclick="removeFromCart('${item.id}')">
                    Hapus
                </button>
            </div>
        `).join("")
        : "<p>Keranjang masih kosong 🍩</p>";
}

function toggleCart() {
    const element = document.getElementById("cart");

    element.style.display =
        element.style.display === "flex" ? "none" : "flex";
}


// ===============================
// CHECKOUT KE SUPABASE
// ===============================

async function checkout() {
    if (cart.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const customerName = prompt("Masukkan nama lengkap:");
    if (!customerName || !customerName.trim()) return;

    const customerPhone = prompt("Masukkan nomor WhatsApp:");
    if (!customerPhone || !customerPhone.trim()) return;

    const checkoutButton = document.querySelector(".checkout-btn");

    checkoutButton.disabled = true;
    checkoutButton.textContent = "Menyimpan pesanan...";

    try {
        const { data: orderId, error } = await supabaseClient
            .rpc("create_order", {
                p_customer_name: customerName.trim(),
                p_customer_phone: customerPhone.trim(),
                p_items: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity
                }))
            });

        if (error) throw error;

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        );

        let message = `Halo Donatku! Saya sudah membuat pesanan.\n`;
        message += `Nomor pesanan: ${orderId}\n\n`;

        cart.forEach(item => {
            message += `${item.name} x ${item.quantity}\n`;
        });

        message += `\nTotal: ${rupiah(total)}`;
        message += "\nNama: " + customerName;
        message += "\nNomor WhatsApp: " + customerPhone;

        // GANTI DENGAN NOMOR WHATSAPP TOKO
        const phone = "6281234567890";

        const url =
            "https://wa.me/" + phone +
            "?text=" + encodeURIComponent(message);

        window.open(url, "_blank");

        alert("Pesanan berhasil disimpan ke Supabase!");

        cart = [];
        updateCart();
        toggleCart();

    } catch (error) {
        console.error(error);
        alert("Gagal menyimpan pesanan: " + error.message);
    } finally {
        checkoutButton.disabled = false;
        checkoutButton.textContent = "Checkout WhatsApp";
    }
}


// ===============================
// JALANKAN WEBSITE
// ===============================

loadProducts();
updateCart();
