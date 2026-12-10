// Shape of GET /api/v1/dashboard.
export type Overview = {
    summary: {
        total_products: number;
        total_categories: number;
        total_value: number;
        average_price: number;
    };
    categories: { category: string; products: number; total_value: number }[];
    top_products: { id: number; name: string; price: number }[];
};
