// Shapes of /api/v1/products.
export type Product = {
    id: number;
    name: string;
    category: string;
    // Whole rupiah.
    price: number;
    thumbnail_url?: string;
    created_at: string;
    updated_at: string;
};

export type ProductList = {
    products: Product[];
    total: number;
    limit: number;
    offset: number;
};

// Body of POST and PUT. An empty thumbnail_url means no picture.
export type ProductInput = {
    name: string;
    category: string;
    price: number;
    thumbnail_url: string;
};
