const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface VisualAidImage {
	id: number;
	image: string;
}

export interface VisualAidResponse {
	total_images: number;
	data: VisualAidImage[];
}

export async function getVisualAidImages(): Promise<VisualAidResponse> {
	try {
		console.log("🔄 Fetching visual aid images...");

		const response = await fetch(`${API_BASE_URL}/visual-aid`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		console.log("📡 Visual aid response status:", response.status);
		const result = await response.json();
		console.log(`✅ Fetched ${result.data?.length || 0} visual aid images`);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch visual aid images:", error);
		return {
			total_images: 0,
			data: [],
		};
	}
}
