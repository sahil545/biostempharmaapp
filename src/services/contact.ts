const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface ContactFormData {
	name: string;
	phone: string;
	email: string;
	message: string;
}

export interface ContactFormResponse {
	status: number;
	message: string;
}

/**
 * Submit contact form to admin
 */
export async function submitContactForm(
	data: ContactFormData,
): Promise<ContactFormResponse> {
	try {
		console.log("🔄 Submitting contact form:", data);

		// Build query parameters
		const params = new URLSearchParams({
			phone: data.phone,
			name: data.name,
			email: data.email,
			message: data.message,
		});

		const response = await fetch(
			`${API_BASE_URL}/contactform?${params.toString()}`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
			},
		);

		console.log("📡 Contact form response status:", response.status);
		const result = await response.json();
		console.log("✅ Contact form result:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to submit contact form:", error);
		return {
			status: 0,
			message: "Failed to submit enquiry. Please try again.",
		};
	}
}
