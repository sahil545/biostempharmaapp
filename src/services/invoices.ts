import { getAccessToken } from "@/services/auth";

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface Invoice {
	po_id: number;
	po_number: string;
	invoice: string;
	status: string;
	amount: string;
	date: string;
}

export interface InvoicesResponse {
	status: boolean;
	invoices: Invoice[];
}

export async function getMyInvoices(): Promise<InvoicesResponse> {
	try {
		const accessToken = getAccessToken();
		console.log("🔄 Fetching invoices...");

		const params = new URLSearchParams({ access_token: accessToken || "" });
		const response = await fetch(`${API_BASE_URL}/my-invoices?${params}`, {
			method: "GET",
		});

		console.log("📡 Invoices response status:", response.status);
		const result = await response.json();
		console.log(`✅ Fetched ${result.invoices?.length || 0} invoices`);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch invoices:", error);
		return { status: false, invoices: [] };
	}
}

export function formatInvoiceStatus(status: string): string {
	return status
		.replace(/_/g, " ")
		.replace(/\b\w/g, (c) => c.toUpperCase());
}
