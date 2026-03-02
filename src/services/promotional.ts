const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface PromotionalImage {
	id: number;
	image: string;
}

export interface PromotionalResponse {
	total_images: number;
	data: PromotionalImage[];
}

export async function getPromotionalImages(): Promise<PromotionalResponse> {
	try {
		console.log("🔄 Fetching promotional images...");

		const response = await fetch(`${API_BASE_URL}/promotion`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 Promotional images response status:", response.status);
		const result = await response.json();
		console.log(`✅ Fetched ${result.data?.length || 0} promotional images`);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch promotional images:", error);
		return {
			total_images: 0,
			data: [],
		};
	}
}
