const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface SubmitPOPaymentData {
	po_number: string;
	amount: string;
	utr_number: string;
	payment_type: string;
	payment_screenshot?: File | null;
}

export interface SubmitPOPaymentResponse {
	status: number;
	message: string;
}

/**
 * Submit PO Payment with optional screenshot using multipart/form-data
 */
export async function submitPOPayment(
	data: SubmitPOPaymentData,
): Promise<SubmitPOPaymentResponse> {
	try {
		// Get access token from localStorage (check both locations for compatibility)
		let accessToken = localStorage.getItem("access_token") || "";

		// Fallback: Try to get from user_profile if not found in access_token
		if (!accessToken) {
			const userProfileStr = localStorage.getItem("user_profile");
			const userProfile = userProfileStr ? JSON.parse(userProfileStr) : null;
			accessToken = userProfile?.access_token || "";
		}

		console.log("🔄 Submitting PO payment:", {
			po_number: data.po_number,
			amount: data.amount,
			payment_type: data.payment_type,
			has_screenshot: !!data.payment_screenshot,
			has_token: !!accessToken,
			token_length: accessToken.length,
		});

		// Check if access token exists
		if (!accessToken) {
			console.error("❌ No access token found - user may not be logged in");
			return {
				status: 0,
				message: "Please log in to submit payment",
			};
		}

		// Build FormData for multipart/form-data request
		const formData = new FormData();
		formData.append("access_token", accessToken);
		formData.append("po_number", data.po_number);
		formData.append("amount", data.amount);
		formData.append("utr_number", data.utr_number);
		formData.append("payment_type", data.payment_type);

		if (data.payment_screenshot) {
			formData.append("payment_screenshot", data.payment_screenshot);
			console.log("📷 Screenshot attached:", data.payment_screenshot.name);
		}

		// Do NOT set Content-Type header — browser sets it automatically with boundary for FormData
		const response = await fetch(`${API_BASE_URL}/submit-po-payment`, {
			method: "POST",
			body: formData,
		});

		console.log("📡 Response status:", response.status);

		const result = await response.json();
		console.log("📥 Response data:", result);

		return result;
	} catch (error) {
		console.error("❌ Submit PO payment error:", error);
		return {
			status: 0,
			message: "Failed to submit payment. Please try again.",
		};
	}
}
