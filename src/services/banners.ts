// Banner API Types and Functions

export interface Banner {
	id: number;
	image: string;
}

export interface BannersResponse {
	data: Banner[];
}

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

// Fetch home banners
export async function getHomeBanners(): Promise<BannersResponse> {
	try {
		console.log("🔄 Fetching home banners from:", `${API_BASE_URL}/homebanner`);
		const response = await fetch(`${API_BASE_URL}/homebanner`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 Banner response status:", response.status);
		const result = await response.json();
		console.log("✅ Banners received:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch home banners:", error);
		return {
			data: [],
		};
	}
}
