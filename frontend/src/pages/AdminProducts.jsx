
import React, { useEffect, useState } from "react";
import axios from "axios";

const categories = [
    "Beauty & Personal Care",
    "Fashion & Clothing",
    "Crockery & Kitchen",
    "Home & Living",
    "Bags & Accessories",
    "Footwear",
    "Jewellery & Watches",
    "Electronics"
];

function AdminProducts() {

    const [products, setProducts] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const [form, setForm] = useState({
        name: "",
        description: "",
        price: "",
        image: "",
        stock: "",
        category: categories[0]
    });

    const token = localStorage.getItem("token");

    // FETCH PRODUCTS
    const fetchProducts = async () => {
        try {
            const response = await axios.get(
                "http://localhost:5000/api/products"
            );

            setProducts(response.data);

        } catch (error) {
            alert("Unable to load products");
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // HANDLE FORM INPUT
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // RESET FORM
    const resetForm = () => {
        setEditingId(null);

        setForm({
            name: "",
            description: "",
            price: "",
            image: "",
            stock: "",
            category: categories[0]
        });
    };

    // ADD OR UPDATE PRODUCT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const productData = {
                ...form,
                price: Number(form.price),
                stock: Number(form.stock)
            };

            if (editingId) {

                await axios.put(
                    `http://localhost:5000/api/products/${editingId}`,
                    productData,
                    config
                );

                alert("Product updated successfully!");

            } else {

                await axios.post(
                    "http://localhost:5000/api/products",
                    productData,
                    config
                );

                alert("Product added successfully!");
            }

            resetForm();
            fetchProducts();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Something went wrong"
            );
        }
    };

    // EDIT PRODUCT
    const handleEdit = (product) => {

        setEditingId(product.id);

        setForm({
            name: product.name,
            description: product.description || "",
            price: product.price,
            image: product.image || "",
            stock: product.stock,
            category: product.category || categories[0]
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // DELETE PRODUCT
    const handleDelete = async (id) => {

        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {

            await axios.delete(
                `http://localhost:5000/api/products/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Product deleted successfully!");

            fetchProducts();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete product"
            );
        }
    };

    // STOCK SUMMARY
    const lowStockProducts = products.filter(
        (product) =>
            Number(product.stock) > 0 &&
            Number(product.stock) < 5
    );

    const outOfStockProducts = products.filter(
        (product) => Number(product.stock) === 0
    );

    // SEARCH AND CATEGORY FILTER
    const filteredProducts = products.filter((product) => {

        const matchesSearch = product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // STOCK STATUS
    const getStockStatus = (stock) => {

        const quantity = Number(stock);

        if (quantity === 0) {
            return {
                text: "Out of Stock",
                color: "#ff5555"
            };
        }

        if (quantity < 5) {
            return {
                text: `Low Stock - Only ${quantity} left!`,
                color: "#ffb74d"
            };
        }

        return {
            text: "In Stock",
            color: "#4caf50"
        };
    };

    return (

        <div style={styles.page}>

            <h1 style={styles.heading}>
                Admin Product Management
            </h1>

            <p style={styles.subtitle}>
                Manage your ShopEasy products.
            </p>

            {/* ADD / EDIT PRODUCT FORM */}

            <form
                onSubmit={handleSubmit}
                style={styles.form}
            >

                <h2>
                    {editingId ? "Edit Product" : "Add New Product"}
                </h2>

                {[
                    { name: "name", label: "Product Name" },
                    { name: "description", label: "Description" },
                    { name: "price", label: "Price", type: "number" },
                    { name: "image", label: "Image URL" },
                    { name: "stock", label: "Stock", type: "number" }
                ].map((field) => (

                    <div key={field.name} style={styles.field}>

                        <label>{field.label}</label>

                        <input
                            type={field.type || "text"}
                            name={field.name}
                            value={form[field.name]}
                            onChange={handleChange}
                            required
                            min={field.type === "number" ? "0" : undefined}
                            step={
                                field.name === "price"
                                    ? "0.01"
                                    : "1"
                            }
                            style={styles.input}
                        />

                    </div>

                ))}

                <label>Category</label>

                <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    style={styles.input}
                >

                    {categories.map((category) => (

                        <option key={category} value={category}>
                            {category}
                        </option>

                    ))}

                </select>

                <button
                    type="submit"
                    style={styles.primaryButton}
                >
                    {editingId ? "Update Product" : "Add Product"}
                </button>

                {editingId && (

                    <button
                        type="button"
                        onClick={resetForm}
                        style={styles.cancelButton}
                    >
                        Cancel Edit
                    </button>

                )}

            </form>

            {/* PRODUCT SUMMARY */}

            <div style={styles.summary}>

                <h2>Product Inventory Summary</h2>

                <div style={styles.summaryGrid}>

                    <div style={styles.summaryCard}>
                        <h2>{products.length}</h2>
                        <p>Total Products</p>
                    </div>

                    <div style={styles.summaryCard}>
                        <h2 style={{ color: "#ffb74d" }}>
                            {lowStockProducts.length}
                        </h2>
                        <p>Low Stock Products</p>
                    </div>

                    <div style={styles.summaryCard}>
                        <h2 style={{ color: "#ff5555" }}>
                            {outOfStockProducts.length}
                        </h2>
                        <p>Out of Stock Products</p>
                    </div>

                </div>

            </div>

            {/* SEARCH AND FILTER */}

            <div style={styles.filters}>

                <input
                    type="text"
                    placeholder="Search products by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={styles.searchInput}
                />

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={styles.searchInput}
                >

                    <option value="All">All Categories</option>

                    {categories.map((category) => (

                        <option key={category} value={category}>
                            {category}
                        </option>

                    ))}

                </select>

            </div>

            <h2>
                All Products ({filteredProducts.length})
            </h2>

            {/* PRODUCT CARDS */}

            <div style={styles.productGrid}>

                {filteredProducts.length === 0 ? (

                    <p style={styles.empty}>
                        No products found.
                    </p>

                ) : (

                    filteredProducts.map((product) => {

                        const stockStatus = getStockStatus(product.stock);

                        return (

                            <div
                                key={product.id}
                                style={styles.card}
                            >

                                <img
                                    src={product.image}
                                    alt={product.name}
                                    style={styles.image}
                                />

                                <h3>{product.name}</h3>

                                <p style={styles.category}>
                                    {product.category}
                                </p>

                                <h3 style={styles.price}>
                                    ₹{product.price}
                                </h3>

                                <p>
                                    Stock: {product.stock}
                                </p>

                                <p style={{
                                    color: stockStatus.color,
                                    fontWeight: "bold"
                                }}>
                                    {stockStatus.text}
                                </p>

                                <button
                                    onClick={() => handleEdit(product)}
                                    style={styles.primaryButton}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDelete(product.id)}
                                    style={styles.deleteButton}
                                >
                                    Delete
                                </button>

                            </div>

                        );

                    })

                )}

            </div>

        </div>

    );
}

// STYLES

const styles = {

    page: {
        background: "#080808",
        color: "white",
        minHeight: "100vh",
        padding: "35px"
    },

    heading: {
        color: "#a77bff"
    },

    subtitle: {
        color: "#aaa"
    },

    form: {
        background: "#181818",
        padding: "25px",
        borderRadius: "12px",
        maxWidth: "650px",
        marginBottom: "35px"
    },

    field: {
        marginBottom: "15px"
    },

    input: {
        display: "block",
        width: "100%",
        padding: "12px",
        marginTop: "7px",
        marginBottom: "12px",
        background: "#292929",
        color: "white",
        border: "1px solid #555",
        borderRadius: "6px",
        boxSizing: "border-box"
    },

    primaryButton: {
        background: "#9564dc",
        color: "white",
        border: "none",
        padding: "10px 16px",
        borderRadius: "6px",
        margin: "10px 8px 0 0",
        cursor: "pointer"
    },

    cancelButton: {
        background: "#555",
        color: "white",
        border: "none",
        padding: "10px 16px",
        borderRadius: "6px",
        cursor: "pointer"
    },

    deleteButton: {
        background: "#d93636",
        color: "white",
        border: "none",
        padding: "10px 16px",
        borderRadius: "6px",
        margin: "10px 0 0 8px",
        cursor: "pointer"
    },

    summary: {
        marginBottom: "30px"
    },

    summaryGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "15px"
    },

    summaryCard: {
        background: "#181818",
        padding: "20px",
        borderRadius: "10px",
        textAlign: "center"
    },

    filters: {
        display: "flex",
        gap: "15px",
        flexWrap: "wrap",
        marginBottom: "25px"
    },

    searchInput: {
        flex: "1",
        minWidth: "220px",
        padding: "13px",
        background: "#222",
        color: "white",
        border: "1px solid #555",
        borderRadius: "7px"
    },

    productGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
        gap: "20px"
    },

    card: {
        background: "#181818",
        padding: "15px",
        borderRadius: "12px"
    },

    image: {
        width: "100%",
        height: "160px",
        objectFit: "cover",
        borderRadius: "8px"
    },

    category: {
        color: "#b995ff"
    },

    price: {
        color: "#a77bff"
    },

    empty: {
        color: "#aaa"
    }

};

export default AdminProducts;
