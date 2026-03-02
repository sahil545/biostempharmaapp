const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface PDFLinkResponse {
	status: number;
	url: string;
}

export async function getPDFLink(
	location: string,
	menuItemTitle: string,
): Promise<PDFLinkResponse> {
	try {
		console.log(
			`🔄 Fetching PDF link for location: ${location}, title: ${menuItemTitle}`,
		);

		const params = new URLSearchParams({
			location: location,
			menu_item_title: menuItemTitle,
		});

		const response = await fetch(
			`${API_BASE_URL}/get-pdf-link?${params.toString()}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			},
		);

		console.log("📡 PDF link response status:", response.status);
		const result = await response.json();
		console.log("✅ PDF link result:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch PDF link:", error);
		return {
			status: 0,
			url: "",
		};
	}
}
