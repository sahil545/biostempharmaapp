import { getAccessToken } from "./auth";

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface OrderItem {
	id: number;
	title: string;
	image: string;
	quantity: number;
	packing: string;
	in_stock: string;
}

export interface Order {
	po_id: number;
	po_number: string;
	status: "completed" | "ready_for_payment" | "pending" | "processing" | "payment_submitted";
	payment_type: string;
	payment_amount: string;
	po_uploaded_file: string;
	requested_at: string;
	items: OrderItem[];
}

export interface POHistoryResponse {
	status: boolean;
	payment_types: string[];
	orders: Order[];
}

export async function getPOHistory(): Promise<POHistoryResponse> {
	try {
		const accessToken = getAccessToken();

		if (!accessToken) {
			console.warn("⚠️ No access token available for PO history");
			return {
				status: false,
				payment_types: [],
				orders: [],
			};
		}

		console.log("🔄 Fetching PO history...");
		console.log("🔑 Access token (first 20 chars):", accessToken.substring(0, 20) + "...");

		// Add timestamp to prevent caching
		const timestamp = new Date().getTime();
		const url = `${API_BASE_URL}/po-history?access_token=${accessToken}&_t=${timestamp}`;
		console.log("🌐 Request URL:", url.replace(accessToken, "***TOKEN***"));

		const response = await fetch(url, {
			method: "GET",
		});

		console.log("📡 PO history response status:", response.status);
		console.log("📡 Response OK:", response.ok);

		if (!response.ok) {
			console.error("❌ HTTP error! status:", response.status);
			const errorText = await response.text();
			console.error("❌ Error response:", errorText);
			return {
				status: false,
				payment_types: [],
				orders: [],
			};
		}

		const result = await response.json();
		console.log("📦 PO history full response:", JSON.stringify(result, null, 2));
		console.log("📊 Response status field:", result.status);
		console.log("📊 Response orders field:", result.orders);
		console.log("📊 Number of orders:", result.orders?.length || 0);

		// Ensure we always return a valid structure
		const returnData = {
			status: result.status !== undefined ? result.status : true,
			payment_types: result.payment_types || [],
			orders: result.orders || [],
		};

		console.log("✅ Returning data:", {
			status: returnData.status,
			payment_types_count: returnData.payment_types.length,
			orders_count: returnData.orders.length,
		});

		return returnData;
	} catch (error) {
		console.error("❌ Failed to fetch PO history:", error);
		console.error("❌ Error details:", error);
		return {
			status: false,
			payment_types: [],
			orders: [],
		};
	}
}
