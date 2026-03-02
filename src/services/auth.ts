export interface RegistrationData {
	phoneNumber: string;
	password: string;
	name: string;
	email: string;
	state: string;
	district: string;
	working_area: string;
	drug_license: string;
	device: string;
}

export interface RegistrationResponse {
	status: number;
	message: string;
	access_token?: string;
}

export interface LoginData {
	phoneNumber: string;
	password: string;
	device: string;
	device_token?: string;
}

export interface UserProfile {
	access_token: string;
	user_id: number;
	name: string;
	email: string;
	phoneNumber: string;
	device_token?: string;
	state: string;
	district: string;
	working_area: string;
	drug_license: string;
}

export interface LoginResponse {
	status: number;
	message: string;
	user?: UserProfile;
}

const API_BASE_URL = "https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1";

export async function registerUser(
	data: RegistrationData,
): Promise<RegistrationResponse> {
	try {
		const response = await fetch(`${API_BASE_URL}/orangebioUserRegister`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(data),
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

// Token management
export function saveAccessToken(token: string): void {
	localStorage.setItem("access_token", token);
}

export function getAccessToken(): string | null {
	return localStorage.getItem("access_token");
}

export function clearAccessToken(): void {
	localStorage.removeItem("access_token");
}

export function isAuthenticated(): boolean {
	return !!getAccessToken();
}

// User profile management
export function saveUserProfile(profile: UserProfile): void {
	localStorage.setItem("user_profile", JSON.stringify(profile));
}

export function getUserProfile(): UserProfile | null {
	const profile = localStorage.getItem("user_profile");
	return profile ? JSON.parse(profile) : null;
}

export function updateUserProfileData(updates: Partial<UserProfile>): void {
	const currentProfile = getUserProfile();
	if (currentProfile) {
		const updatedProfile = { ...currentProfile, ...updates };
		saveUserProfile(updatedProfile);
	}
}

export function clearUserProfile(): void {
	localStorage.removeItem("user_profile");
}

// Login API
export async function loginByPhone(
	data: LoginData,
): Promise<LoginResponse> {
	try {
		const response = await fetch(`${API_BASE_URL}/loginByPhone`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(data),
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

// Logout
export function logout(): void {
	clearAccessToken();
	clearUserProfile();
	// Clear cart from localStorage on logout to prevent showing old user's cart
	localStorage.removeItem("cart");
}

/**
 * Login with device token registration
 * This is a wrapper that calls loginByPhone and then registers device token
 */
export async function loginWithDeviceRegistration(
	data: LoginData,
): Promise<LoginResponse> {
	const result = await loginByPhone(data);

	// If login successful, register device token
	if (result.status === 1 && result.user?.access_token) {
		// Import dynamically to avoid circular dependencies
		import('./device-token').then(({ registerDeviceTokenAfterLogin }) => {
			registerDeviceTokenAfterLogin(result.user!.access_token).catch((error) => {
				console.error('Failed to register device token after login:', error);
			});
		});
	}

	return result;
}
