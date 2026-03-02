const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export interface ProfileData {
	user_id: number;
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	state: string;
	district: string;
	drug_license: string;
	address: string;
	profile_photo: string;
}

export interface ProfileResponse {
	status: number;
	message: string;
	user?: ProfileData;
}

export interface UpdateProfileData {
	first_name: string;
	last_name: string;
	state: string;
	district: string;
	drug_license: string;
	address: string;
	profile_photo?: File | null;
}

export async function getProfile(accessToken: string): Promise<ProfileResponse> {
	try {
		console.log("🔄 Fetching user profile...");

		const response = await fetch(
			`${API_BASE_URL}/get-profile?access_token=${accessToken}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			},
		);

		console.log("📡 Profile response status:", response.status);
		const result = await response.json();
		console.log("✅ Profile result:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to fetch profile:", error);
		return {
			status: 0,
			message: "Failed to fetch profile. Please try again.",
		};
	}
}

export async function updateProfile(
	accessToken: string,
	data: UpdateProfileData,
): Promise<ProfileResponse> {
	try {
		console.log("🔄 Updating user profile...", data);

		// Create FormData for multipart/form-data request
		const formData = new FormData();
		formData.append("access_token", accessToken);
		formData.append("first_name", data.first_name);
		formData.append("last_name", data.last_name);
		formData.append("state", data.state);
		formData.append("district", data.district);
		formData.append("drug_license", data.drug_license);
		formData.append("address", data.address);

		// Only append profile_photo if a new file is provided
		if (data.profile_photo) {
			formData.append("profile_photo", data.profile_photo);
			console.log("📷 Profile photo included in update");
		}

		// Log FormData contents for debugging
		console.log("📦 FormData contents:");
		for (const pair of formData.entries()) {
			if (pair[1] instanceof File) {
				console.log(`  ${pair[0]}: [File: ${pair[1].name}, ${pair[1].size} bytes]`);
			} else {
				console.log(`  ${pair[0]}: ${pair[1]}`);
			}
		}

		const response = await fetch(
			`${API_BASE_URL}/ogbEditProfile`,
			{
				method: "POST",
				// Do NOT set Content-Type header - let browser set it with boundary
				body: formData,
			},
		);

		console.log("📡 Update profile response status:", response.status);
		const result = await response.json();
		console.log("✅ Update profile result:", result);
		return result;
	} catch (error) {
		console.error("❌ Failed to update profile:", error);
		return {
			status: 0,
			message: "Failed to update profile. Please try again.",
		};
	}
}
