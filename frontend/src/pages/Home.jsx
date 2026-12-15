
import React, { useEffect, useState } from "react";
import API from "../api";

function Home() {
    const user = JSON.parse(localStorage.getItem("user"));

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const categories = [
        {
            name: "Beauty & Personal Care",
            image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800"
        },
        {
            name: "Fashion & Clothing",
            image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800"
        },
        {
            name: "Crockery & Kitchen",
            image: "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=800"
        },
        {
            name: "Home & Living",
            image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800"
        },
        {
            name: "Bags & Accessories",
            image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800"
        },
        {
            name: "Footwear",
            image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"
        },
        {
            name: "Jewellery & Watches",
            image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800"
        },
        {
            name: "Electronics",
            image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"
        }
    ];

    // Generate category section IDs
    const getCategoryId = (name) =>
        "category-" + name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

    // Fetch products when page loads
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await API.get("/api/products");

            console.log("Products API response:", response.data);

            // Handle both array and { products: [...] } responses
            const productList = Array.isArray(response.data)
                ? response.data
                : response.data.products || [];

            setProducts(productList);

        } catch (error) {
            console.error("Failed to fetch products:", error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // Add product to cart
    const handleAddToCart = async (productId) => {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first!");
            return;
        }

        try {
            const response = await API.post(
                "/api/cart/add",
                {
                    product_id: productId,
                    quantity: 1
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(response.data.message);

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to add product to cart"
            );
        }
    };

    // Normalize category names to avoid spaces/case mismatches
    const normalizeCategory = (category) =>
        String(category || "Uncategorized")
            .trim()
            .toLowerCase();

    // Group products by category
    const groupedProducts = products.reduce((groups, product) => {
        const category = normalizeCategory(product.category);

        if (!groups[category]) {
            groups[category] = [];
        }

        groups[category].push(product);

        return groups;
    }, {});

    // Scroll to selected category
    const scrollToCategory = (categoryName) => {
        const element = document.getElementById(
            getCategoryId(categoryName)
        );

        if (element) {
            element.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            window.history.replaceState(
                null,
                "",
                `#${getCategoryId(categoryName)}`
            );
        }
    };

    return (
        <div style={styles.container}>

            {/* HERO SECTION */}
            <section style={styles.hero}>
                <div style={styles.heroContent}>

                    <p style={styles.tagline}>
                        WELCOME TO SHOPEASY
                    </p>

                    <h1 style={styles.heroTitle}>
                        SHOP MORE.
                        <br />
                        LIVE BETTER.
                    </h1>

                    <p style={styles.heroText}>
                        Hello, {user ? user.name : "Guest"}!
                        Discover fashion, beauty, electronics
                        and everything you love.
                    </p>

                    <button
                        style={styles.shopButton}
                        onClick={() =>
                            scrollToCategory("Beauty & Personal Care")
                        }
                    >
                        Explore Collections →
                    </button>

                </div>
            </section>

            {/* CATEGORY SECTION */}
            <section style={styles.section}>

                <div style={styles.sectionHeader}>

                    <p style={styles.smallTitle}>
                        EXPLORE COLLECTIONS
                    </p>

                    <h2 style={styles.sectionTitle}>
                        Shop By Category
                    </h2>

                    <p style={styles.sectionText}>
                        Find everything you need in one place.
                    </p>

                </div>

                <div style={styles.categoryGrid}>

                    {categories.map((category) => (
                        <div
                            key={category.name}
                            style={styles.categoryCard}
                            onClick={() =>
                                scrollToCategory(category.name)
                            }
                        >

                            <img
                                src={category.image}
                                alt={category.name}
                                style={styles.categoryImage}
                            />

                            <div style={styles.categoryOverlay}>

                                <h3>{category.name}</h3>

                                <span>
                                    Explore Collection →
                                </span>

                            </div>

                        </div>
                    ))}

                </div>

            </section>

            {/* PRODUCT SECTION */}
            <section style={styles.section}>

                <div style={styles.sectionHeader}>

                    <p style={styles.smallTitle}>
                        OUR COLLECTION
                    </p>

                    <h2 style={styles.sectionTitle}>
                        Discover Our Products
                    </h2>

                    <p style={styles.sectionText}>
                        Explore products selected for you.
                    </p>

                </div>

                {loading ? (

                    <h3 style={styles.message}>
                        Loading products...
                    </h3>

                ) : products.length === 0 ? (

                    <h3 style={styles.message}>
                        No products available. Please try again later.
                    </h3>

                ) : (

                    categories.map((category) => {

                        const categoryProducts =
                            groupedProducts[
                                normalizeCategory(category.name)
                            ] || [];

                        return (

                            <div
                                key={category.name}
                                id={getCategoryId(category.name)}
                                style={styles.productSection}
                            >

                                <h2 style={styles.categoryHeading}>
                                    {category.name}
                                </h2>

                                {categoryProducts.length === 0 ? (

                                    <p style={styles.emptyMessage}>
                                        Products coming soon!
                                    </p>

                                ) : (

                                    <div style={styles.productGrid}>

                                        {categoryProducts.map((product) => (

                                            <div
                                                key={product.id}
                                                style={styles.productCard}
                                            >

                                                <div style={styles.productImageBox}>

                                                    <img
                                                        src={
                                                            product.image ||
                                                            "https://placehold.co/500x400/222/fff?text=ShopEasy"
                                                        }
                                                        alt={product.name}
                                                        style={styles.productImage}
                                                    />

                                                </div>

                                                <div style={styles.productInfo}>

                                                    <h3>{product.name}</h3>

                                                    <p style={styles.price}>
                                                        ₹{Number(product.price).toLocaleString("en-IN")}
                                                    </p>

                                                    <p style={styles.stock}>
                                                        {Number(product.stock) > 0
                                                            ? `Available: ${product.stock}`
                                                            : "Out of Stock"}
                                                    </p>

                                                    <button
                                                        style={{
                                                            ...styles.button,
                                                            ...(Number(product.stock) <= 0
                                                                ? styles.disabledButton
                                                                : {})
                                                        }}
                                                        disabled={Number(product.stock) <= 0}
                                                        onClick={() =>
                                                            handleAddToCart(product.id)
                                                        }
                                                    >
                                                        {Number(product.stock) > 0
                                                            ? "ADD TO CART"
                                                            : "OUT OF STOCK"}
                                                    </button>

                                                </div>

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </div>

                        );

                    })

                )}

                {/* UNCATEGORIZED PRODUCTS */}
                {groupedProducts["uncategorized"] && (

                    <div
                        id={getCategoryId("Uncategorized")}
                        style={styles.productSection}
                    >

                        <h2 style={styles.categoryHeading}>
                            Uncategorized
                        </h2>

                        <div style={styles.productGrid}>

                            {groupedProducts["uncategorized"].map((product) => (

                                <div
                                    key={product.id}
                                    style={styles.productCard}
                                >

                                    <img
                                        src={
                                            product.image ||
                                            "https://placehold.co/500x400/222/fff?text=ShopEasy"
                                        }
                                        alt={product.name}
                                        style={styles.productImage}
                                    />

                                    <div style={styles.productInfo}>

                                        <h3>{product.name}</h3>

                                        <p style={styles.price}>
                                            ₹{Number(product.price).toLocaleString("en-IN")}
                                        </p>

                                        <button
                                            style={styles.button}
                                            disabled={Number(product.stock) <= 0}
                                            onClick={() =>
                                                handleAddToCart(product.id)
                                            }
                                        >
                                            {Number(product.stock) > 0
                                                ? "ADD TO CART"
                                                : "OUT OF STOCK"}
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                )}

            </section>

            {/* FOOTER */}
            <section style={styles.footerBanner}>

                <h2>YOUR STYLE. YOUR CHOICE.</h2>

                <p>
                    Everything you love, just one click away.
                </p>

            </section>

        </div>
    );
}

const styles = {

    container: {
        backgroundColor: "#080808",
        color: "#ffffff",
        minHeight: "100vh",
        paddingBottom: "40px"
    },

    hero: {
        minHeight: "420px",
        display: "flex",
        alignItems: "center",
        padding: "50px 8%",
        backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,0.95), rgba(0,0,0,0.35)), url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600')",
        backgroundSize: "cover",
        backgroundPosition: "center"
    },

    heroContent: {
        maxWidth: "650px"
    },

    tagline: {
        color: "#c49aff",
        letterSpacing: "4px",
        fontWeight: "bold"
    },

    heroTitle: {
        fontSize: "clamp(42px, 7vw, 75px)",
        lineHeight: "1.05",
        margin: "15px 0",
        fontWeight: "900"
    },

    heroText: {
        color: "#cccccc",
        fontSize: "17px",
        lineHeight: "1.8",
        marginBottom: "28px"
    },

    shopButton: {
        backgroundColor: "#9b6bea",
        color: "white",
        padding: "14px 25px",
        borderRadius: "7px",
        border: "none",
        fontWeight: "bold",
        cursor: "pointer"
    },

    section: {
        padding: "45px 5%"
    },

    sectionHeader: {
        marginBottom: "30px"
    },

    smallTitle: {
        color: "#b88aff",
        letterSpacing: "3px",
        fontSize: "12px",
        fontWeight: "bold"
    },

    sectionTitle: {
        fontSize: "32px",
        margin: "8px 0"
    },

    sectionText: {
        color: "#999999"
    },

    categoryGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "20px"
    },

    categoryCard: {
        height: "260px",
        position: "relative",
        overflow: "hidden",
        borderRadius: "12px",
        display: "block",
        color: "white",
        cursor: "pointer",
        backgroundColor: "#222"
    },

    categoryImage: {
        width: "100%",
        height: "100%",
        objectFit: "cover"
    },

    categoryOverlay: {
        position: "absolute",
        inset: "0",
        background: "linear-gradient(transparent, rgba(0,0,0,0.9))",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: "20px"
    },

    productSection: {
        marginBottom: "50px",
        scrollMarginTop: "30px"
    },

    categoryHeading: {
        borderLeft: "4px solid #a678ed",
        paddingLeft: "15px",
        marginBottom: "22px",
        fontSize: "25px"
    },

    productGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
        gap: "22px"
    },

    productCard: {
        backgroundColor: "#171717",
        border: "1px solid #303030",
        borderRadius: "12px",
        overflow: "hidden"
    },

    productImageBox: {
        height: "230px",
        overflow: "hidden",
        backgroundColor: "#222"
    },

    productImage: {
        width: "100%",
        height: "230px",
        objectFit: "cover"
    },

    productInfo: {
        padding: "18px"
    },

    price: {
        fontSize: "22px",
        fontWeight: "bold",
        color: "#c49aff"
    },

    stock: {
        color: "#999",
        fontSize: "13px"
    },

    button: {
        width: "100%",
        padding: "13px",
        backgroundColor: "#9564dc",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer",
        fontWeight: "bold",
        marginTop: "10px"
    },

    disabledButton: {
        backgroundColor: "#555",
        cursor: "not-allowed"
    },

    emptyMessage: {
        color: "#888",
        backgroundColor: "#151515",
        padding: "25px",
        borderRadius: "10px"
    },

    message: {
        textAlign: "center",
        padding: "30px",
        color: "#aaa"
    },

    footerBanner: {
        textAlign: "center",
        backgroundColor: "#17121f",
        padding: "45px 20px",
        margin: "20px 5%",
        borderRadius: "12px"
    }

};

export default Home;
