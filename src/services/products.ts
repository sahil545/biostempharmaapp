// Product API Types and Functions

export interface Product {
	id: number;
	title: string;
	image: string;
}

export interface ProductsRequest {
	pro_offset: number;
	category_id?: number[] | string;
}

export interface ProductsResponse {
	status: number;
	pro_offset: number;
	total: number;
	data: Product[];
}

export interface Category {
	id: number;
	name: string;
	product_count: number;
}

export interface CategoriesResponse {
	status: number;
	result: Category[];
}

export interface SearchProductsResponse {
	status: string;
	products: Product[];
}

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

// Fetch all products with optional pagination and category filtering
export async function getAllProducts(
	request: ProductsRequest,
): Promise<ProductsResponse> {
	try {
		const response = await fetch(`${API_BASE_URL}/getAllProduct`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(request),
		});

		const result = await response.json();
		return result;
	} catch (error) {
		return {
			status: 0,
			pro_offset: request.pro_offset,
			total: 0,
			data: [],
		};
	}
}

// Helper function to decode HTML entities
function decodeHtmlEntities(text: string): string {
	const textarea = document.createElement("textarea");
	textarea.innerHTML = text;
	return textarea.value;
}

// Search products by name (searches all products from backend)
export async function searchProducts(
	productName: string,
): Promise<SearchProductsResponse> {
	try {
		console.log("🔍 Searching products for:", productName);

		const params = new URLSearchParams({
			product_name: productName,
		});

		const response = await fetch(
			`${API_BASE_URL}/search-products?${params.toString()}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			},
		);

		console.log("📡 Search response status:", response.status);
		const result = await response.json();
		console.log("✅ Search result:", result);

		return result;
	} catch (error) {
		console.error("❌ Failed to search products:", error);
		return {
			status: "error",
			products: [],
		};
	}
}

// Fetch all product categories
export async function getCategories(): Promise<CategoriesResponse> {
	try {
		console.log("🔄 Fetching categories...");

		const response = await fetch(`${API_BASE_URL}/getcategories`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 Categories response status:", response.status);
		const result = await response.json();
		console.log("✅ Categories result:", result);

		// Decode HTML entities in category names
		if (result.status === 1 && result.result) {
			result.result = result.result.map((category: Category) => ({
				...category,
				name: decodeHtmlEntities(category.name),
			}));
		}

		return result;
	} catch (error) {
		console.error("❌ Failed to fetch categories:", error);
		return {
			status: 0,
			result: [],
		};
	}
}
