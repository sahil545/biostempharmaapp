import { getAccessToken } from "./auth";
import type { CartItem } from "@/contexts/CartContext";

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

// API payload item (without price field)
export interface CartItemPayload {
	id: number;
	title: string;
	image: string;
	quantity: number;
	packing?: string;
	in_stock?: string;
}

export interface SaveCartRequest {
	access_token: string;
	items: CartItemPayload[];
}

export interface SaveCartResponse {
	status: number;
	message: string;
}

export interface GetCartResponse {
	items: CartItem[];
	total_amount: number | string;
}

export interface PurchaseOrderRequest {
	access_token: string;
}

export interface PurchaseOrderResponse {
	status: number;
	po_id?: number;
	message: string;
}

export async function createPurchaseOrder(): Promise<PurchaseOrderResponse> {
	try {
		const accessToken = getAccessToken();

		if (!accessToken) {
			return {
				status: 0,
				message: "Access token not found. Please log in.",
			};
		}

		const response = await fetch(`${API_BASE_URL}/po/request`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				access_token: accessToken,
			}),
		});

		// Handle different HTTP status codes
		if (response.status === 401 || response.status === 403) {
			return {
				status: 0,
				message: "Authentication failed. Please log in again.",
			};
		}

		if (response.status === 400) {
			return {
				status: 0,
				message: "No cart found",
			};
		}

		if (!response.ok) {
			return {
				status: 0,
				message: "Failed to create purchase order",
			};
		}

		const result = await response.json();

		// Register device token after successful purchase order
		if (result.status === 1) {
			// Import dynamically to avoid circular dependencies
			import('./device-token').then(({ registerDeviceTokenAfterPurchaseOrder }) => {
				registerDeviceTokenAfterPurchaseOrder(accessToken).catch((error) => {
					console.error('Failed to register device token after PO:', error);
				});
			});
		}

		return result;
	} catch (error) {
		return {
			status: 0,
			message: error instanceof Error ? error.message : "Network error occurred",
		};
	}
}

export async function getCartFromServer(): Promise<GetCartResponse | null> {
	try {
		const accessToken = getAccessToken();

		if (!accessToken) {
			return null;
		}

		const response = await fetch(
			`${API_BASE_URL}/cart?access_token=${encodeURIComponent(accessToken)}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			}
		);

		if (!response.ok) {
			console.error("Failed to fetch cart from server");
			return null;
		}

		const result = await response.json();
		return result;
	} catch (error) {
		console.error("Error fetching cart:", error);
		return null;
	}
}

export async function saveCartToServer(
	items: CartItem[],
): Promise<SaveCartResponse> {
	try {
		const accessToken = getAccessToken();

		if (!accessToken) {
			return {
				status: 0,
				message: "Access token not found. Please log in.",
			};
		}

		// Transform cart items to payload format (exclude price field)
		const itemsPayload: CartItemPayload[] = items.map((item) => ({
			id: item.id,
			title: item.title,
			image: item.image,
			quantity: item.quantity,
			packing: item.packing,
			in_stock: item.in_stock,
		}));

		const response = await fetch(`${API_BASE_URL}/cart/save`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				access_token: accessToken,
				items: itemsPayload,
			}),
		});

		const result = await response.json();
		return result;
	} catch (error) {
		return {
			status: 0,
			message: error instanceof Error ? error.message : "Network error occurred",
		};
	}
}
