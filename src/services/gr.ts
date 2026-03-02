import { getAccessToken } from "@/services/auth";

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface GRRecord {
	po_id: number;
	po_number: string;
	gr: string;
	status: string;
	amount: string;
	date: string;
}

export interface GRResponse {
	status: boolean;
	gr_records: GRRecord[];
}

export async function getMyGR(): Promise<GRResponse> {
	try {
		const accessToken = getAccessToken();
		console.log("🔄 Fetching G.R records...");

		const params = new URLSearchParams({ access_token: accessToken || "" });
		const response = await fetch(`${API_BASE_URL}/my-gr?${params}`, {
			method: "GET",
		});

		console.log("📡 G.R response status:", response.status);
		const result = await response.json();
		console.log(`✅ Fetched ${result.gr_records?.length || 0} G.R records`);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch G.R records:", error);
		return { status: false, gr_records: [] };
	}
}

export function formatGRStatus(status: string): string {
	return status
		.replace(/_/g, " ")
		.replace(/\b\w/g, (c) => c.toUpperCase());
}
