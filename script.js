
// Get HTML elements

const productContainer =
    document.getElementById("productContainer");

const searchInput =
    document.getElementById("searchInput");

const categoryFilter =
    document.getElementById("categoryFilter");

const sortFilter =
    document.getElementById("sortFilter");

const statusMessage =
    document.getElementById("statusMessage");

const cartItems =
    document.getElementById("cartItems");

const wishlistItems =
    document.getElementById("wishlistItems");


// Application data

let products = [];

let cart = JSON.parse(localStorage.getItem("cart")) || [];

let wishlist =
    JSON.parse(localStorage.getItem("wishlist")) || [];


// Fetch products from API

async function fetchProducts() {

    try {

        statusMessage.textContent = "Loading products...";

        const response = await fetch(
            "https://dummyjson.com/products?limit=30"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        products = data.products;

        // Display categories
        loadCategories();

        // Display products
        displayProducts(products);

        // Display saved cart and wishlist
        displayCart();
        displayWishlist();

        statusMessage.textContent =
            "Showing " + products.length + " products";

    } catch (error) {

        statusMessage.textContent =
            "Error: " + error.message;

    }

}


// Load categories

function loadCategories() {

    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);

    });

}


// Display products

function displayProducts(productList) {

    productContainer.innerHTML = "";

    if (productList.length === 0) {

        statusMessage.textContent = "No products found.";

        return;

    }

    statusMessage.textContent =
        "Showing " + productList.length + " products";

    productList.forEach(function(product) {

        const card = document.createElement("div");

        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = product.title;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = "$" + product.price;

        const rating = document.createElement("p");
        rating.textContent = "⭐ " + product.rating;

        const addButton = document.createElement("button");
        addButton.textContent = "Add to Cart";
        addButton.dataset.action = "add";
        addButton.dataset.id = product.id;

        const wishButton = document.createElement("button");
        wishButton.textContent = wishlist.includes(product.id)
            ? "♥ Saved"
            : "♡ Wishlist";

        wishButton.className = "wishlist-btn";
        wishButton.dataset.action = "wishlist";
        wishButton.dataset.id = product.id;

        card.appendChild(image);
        card.appendChild(title);
        card.appendChild(category);
        card.appendChild(price);
        card.appendChild(rating);
        card.appendChild(addButton);
        card.appendChild(wishButton);

        productContainer.appendChild(card);

    });

}


// Search and filter products

function filterProducts() {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedCategory =
        categoryFilter.value;

    let filteredProducts = products.filter(function(product) {

        const matchesSearch =
            product.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });


    // Sorting

    if (sortFilter.value === "low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    }
    else if (sortFilter.value === "high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    }
    else if (sortFilter.value === "rating") {

        filteredProducts.sort((a, b) => b.rating - a.rating);

    }

    displayProducts(filteredProducts);

}


// Search and filter events

searchInput.addEventListener("input", filterProducts);

categoryFilter.addEventListener("change", filterProducts);

sortFilter.addEventListener("change", filterProducts);


// Product button events

productContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "add") {

        addToCart(id);

    }
    else if (button.dataset.action === "wishlist") {

        toggleWishlist(id);

    }

});


// Add product to cart

function addToCart(id) {

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: id,
            quantity: 1
        });

    }

    saveCart();

    alert("Product added to cart!");

}


// Save cart

function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();

}


// Display cart

function displayCart() {

    cartItems.innerHTML = "";

    let total = 0;

    let count = 0;

    cart.forEach(function(item) {

        const product = products.find(
            product => product.id === item.id
        );

        if (!product) return;

        total += product.price * item.quantity;

        count += item.quantity;

        const div = document.createElement("div");

        div.className = "cart-item";

        const title = document.createElement("h3");

        title.textContent = product.title;

        const price = document.createElement("p");

        price.textContent =
            "$" + product.price.toFixed(2);

        const quantity = document.createElement("div");

        quantity.className = "quantity-controls";

        const minus = document.createElement("button");

        minus.textContent = "-";
        minus.dataset.action = "decrease";
        minus.dataset.id = item.id;

        const qty = document.createElement("span");

        qty.textContent = item.quantity;

        const plus = document.createElement("button");

        plus.textContent = "+";
        plus.dataset.action = "increase";
        plus.dataset.id = item.id;

        const remove = document.createElement("button");

        remove.textContent = "Remove";
        remove.dataset.action = "remove";
        remove.dataset.id = item.id;

        quantity.appendChild(minus);
        quantity.appendChild(qty);
        quantity.appendChild(plus);

        div.appendChild(title);
        div.appendChild(price);
        div.appendChild(quantity);
        div.appendChild(remove);

        cartItems.appendChild(div);

    });


    document.getElementById("cartTotal").textContent =
        total.toFixed(2);

    document.getElementById("cartCount").textContent =
        count;

    if (cart.length === 0) {

        cartItems.textContent = "Your cart is empty.";

    }

}


// Cart button events

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);

    const item = cart.find(item => item.id === id);

    if (!item) return;

    if (button.dataset.action === "increase") {

        item.quantity++;

    }
    else if (button.dataset.action === "decrease") {

        item.quantity--;

        if (item.quantity <= 0) {

            cart = cart.filter(item => item.id !== id);

        }

    }
    else if (button.dataset.action === "remove") {

        cart = cart.filter(item => item.id !== id);

    }

    saveCart();

});


// Clear cart

document.getElementById("clearCartBtn")
    .addEventListener("click", function() {

        cart = [];

        saveCart();

    });


// Wishlist functionality

function toggleWishlist(id) {

    if (wishlist.includes(id)) {

        wishlist = wishlist.filter(item => item !== id);

    } else {

        wishlist.push(id);

    }

    saveWishlist();

}


// Save wishlist

function saveWishlist() {

    localStorage.setItem(
        "wishlist",
        JSON.stringify(wishlist)
    );

    displayWishlist();

    // Update product buttons
    filterProducts();

}


// Display wishlist

function displayWishlist() {

    wishlistItems.innerHTML = "";

    document.getElementById("wishCount").textContent =
        wishlist.length;

    wishlist.forEach(function(id) {

        const product = products.find(
            product => product.id === id
        );

        if (!product) return;

        const card = document.createElement("div");

        card.className = "product-card";

        const title = document.createElement("h3");

        title.textContent = product.title;

        const price = document.createElement("p");

        price.textContent = "$" + product.price;

        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";
        removeButton.dataset.id = id;

        removeButton.addEventListener("click", function() {

            toggleWishlist(id);

        });

        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(removeButton);

        wishlistItems.appendChild(card);

    });

    if (wishlist.length === 0) {

        wishlistItems.textContent = "Your wishlist is empty.";

    }

}


// Checkout demonstration

document.getElementById("checkoutBtn")
    .addEventListener("click", function() {

        if (cart.length === 0) {

            alert("Your cart is empty!");

            return;

        }

        alert("Demo checkout successful!");

        cart = [];

        saveCart();

    });


// Load products when website opens

fetchProducts();
