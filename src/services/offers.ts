// Special Offers and New Launch API Types and Functions

export interface OfferProduct {
	id: number;
	title: string;
	image: string;
}

export interface OffersResponse {
	status: number;
	products: OfferProduct[];
}

export interface ProductDetail {
	id: string;
	title: string;
	description: string;
	composition: string;
	packing: string;
	price: string;
	image: string;
	in_stock: string;
}

export interface ProductDetailResponse {
	status: number;
	data: ProductDetail;
}

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

// Fetch special offer products
export async function getSpecialOffers(): Promise<OffersResponse> {
	try {
		console.log("🔄 Fetching special offers from:", `${API_BASE_URL}/spcial-offer-list`);
		const response = await fetch(`${API_BASE_URL}/spcial-offer-list`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 Special offers response status:", response.status);
		const result = await response.json();
		console.log("✅ Special offers received:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch special offers:", error);
		return {
			status: 0,
			products: [],
		};
	}
}

// Fetch new launch products
export async function getNewLaunchProducts(): Promise<OffersResponse> {
	try {
		console.log("🔄 Fetching new launch products from:", `${API_BASE_URL}/get-launch-product`);
		const response = await fetch(`${API_BASE_URL}/get-launch-product`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 New launch response status:", response.status);
		const result = await response.json();
		console.log("✅ New launch products received:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch new launch products:", error);
		return {
			status: 0,
			products: [],
		};
	}
}

// Fetch single product detail
export async function getProductDetail(productId: number): Promise<ProductDetailResponse> {
	try {
		const response = await fetch(`${API_BASE_URL}/getproductinfo?id=${productId}`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		const result = await response.json();
		return result;
	} catch (error) {
		console.error("Failed to fetch product detail:", error);
		throw error;
	}
}
