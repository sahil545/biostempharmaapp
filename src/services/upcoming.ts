const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface UpcomingImage {
	id: number;
	image: string;
}

export interface UpcomingResponse {
	total_images: number;
	data: UpcomingImage[];
}

export async function getUpcomingProducts(): Promise<UpcomingResponse> {
	try {
		console.log("🔄 Fetching upcoming products...");

		const response = await fetch(`${API_BASE_URL}/upcoming_product`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 Upcoming products response status:", response.status);
		const result = await response.json();
		console.log(`✅ Fetched ${result.data?.length || 0} upcoming products`);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch upcoming products:", error);
		return {
			total_images: 0,
			data: [],
		};
	}
}
