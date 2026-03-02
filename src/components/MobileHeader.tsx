import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Share } from "@capacitor/share";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { isAuthenticated, getUserProfile, logout, type UserProfile } from "@/services/auth";
import { Menu, Search, LogOut, Home, User, ShoppingBag, Info, Phone, Download, FileText, Share2, ChevronDown, ChevronRight, Eye, Receipt, ClipboardList } from "lucide-react";
import { NotificationBell } from "@/components/NotificationBell";
import { toast } from "sonner";
import orangeLogo from "@/assets/orange-logo.png";

interface MobileHeaderProps {
	onLoginClick?: () => void;
	onRegisterClick?: () => void;
	onLogoutSuccess?: () => void;
}

export function MobileHeader({ onLoginClick, onRegisterClick, onLogoutSuccess }: MobileHeaderProps) {
	const navigate = useNavigate();
	const [menuOpen, setMenuOpen] = useState(false);
	const [downloadsExpanded, setDownloadsExpanded] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
	const [userProfile, setUserProfile] = useState<UserProfile | null>(getUserProfile());

	// Listen for storage events and profile updates
	useEffect(() => {
		const handleStorageChange = () => {
			setIsLoggedIn(isAuthenticated());
			setUserProfile(getUserProfile());
		};

				const handleProfileUpdate = () => {
			console.log("📡 Profile update event received in MobileHeader");
			setUserProfile(getUserProfile());
		};

		// Listen for storage events (fired when localStorage changes from other tabs/windows)
		window.addEventListener('storage', handleStorageChange);

		// Listen for custom profile update events (fired from profile page after update)
		window.addEventListener('profileUpdated', handleProfileUpdate);

		// Also check on component mount and when menu opens
		handleStorageChange();

		return () => {
			window.removeEventListener('storage', handleStorageChange);
		};
	}, [menuOpen]); // Re-check when menu opens

	const handleLogout = () => {
		logout();
		setMenuOpen(false);
		setIsLoggedIn(false);
		setUserProfile(null);
		onLogoutSuccess?.();
		// Navigate to homepage after logout
		navigate({ to: "/" });
	};

	const handleShareApp = async () => {
		try {
			// Use Capacitor Share for native mobile sharing
			await Share.share({
				title: 'Orange Biotech',
				text: 'Check out Orange Biotech - Quality pharmaceutical products for all your healthcare needs!',
				url: 'https://orangebiotech.in',
				dialogTitle: 'Share Orange Biotech App',
			});
			console.log('✅ App shared successfully');
		} catch (error) {
			// Handle user cancellation or errors
			console.log('Share cancelled or error:', error);
			// Only show error toast if it's not a user cancellation
			if (error && typeof error === 'object' && 'message' in error) {
				const errorMessage = (error as { message: string }).message;
				if (!errorMessage.includes('cancelled') && !errorMessage.includes('canceled')) {
					toast.error('Unable to share', {
						description: 'Sharing is not available on this device',
					});
				}
			}
		}
		setMenuOpen(false);
	};

	return (
		<header className="sticky top-0 z-50 bg-orange-500 text-white shadow-md safe-top">
			<div className="flex items-center justify-between px-4 py-3">
				{/* Hamburger Menu */}
				<Sheet open={menuOpen} onOpenChange={setMenuOpen}>
					<SheetTrigger asChild>
						<Button variant="ghost" size="icon" className="text-white hover:bg-orange-600">
							<Menu className="h-6 w-6" />
						</Button>
					</SheetTrigger>
					<SheetContent side="left" className="w-[280px] overflow-y-auto">
						<SheetHeader>
							<div className="flex items-center justify-center">
								<img
									src="https://biostempharmaapp.bioversalremedies.com/wp-content/themes/orangebio/images/logo.png"
									alt="Orange Biotech Logo"
									className="h-16 w-auto object-contain"
									onError={(e) => {
										const target = e.target as HTMLImageElement;
										target.style.display = 'none';
									}}
								/>
							</div>
						</SheetHeader>
						<nav className="mt-6 flex flex-col gap-2">
							{/* User Profile Section - Only show if logged in */}
							{isLoggedIn && (
								<>
									<div className="bg-orange-50 p-4 rounded-lg mb-2">
										<p className="text-sm text-gray-600 mb-1">Logged in as</p>
										<p className="font-semibold text-gray-800">{userProfile?.name || 'User'}</p>
										<p className="text-xs text-gray-500">{userProfile?.phoneNumber || ''}</p>
									</div>
									<Separator className="my-2" />
								</>
							)}

							{/* Login/Register - Only show if NOT logged in */}
							{!isLoggedIn && (
								<>
									<Button
										variant="default"
										className="justify-start bg-orange-500 hover:bg-orange-600"
										onClick={() => {
											setMenuOpen(false);
											onLoginClick?.();
										}}
									>
										<User className="mr-2 h-4 w-4" />
										Login / Register
									</Button>
									<Separator className="my-2" />
								</>
							)}

							{/* Home */}
							<Button
								variant="ghost"
								className="justify-start"
								onClick={() => {
									setMenuOpen(false);
									navigate({ to: "/" });
								}}
							>
								<Home className="mr-2 h-4 w-4" />
								Home
							</Button>

							{/* Profile - Only show if logged in */}
							{isLoggedIn && (
								<Button
									variant="ghost"
									className="justify-start"
									onClick={() => {
										setMenuOpen(false);
										navigate({ to: "/profile" });
									}}
								>
									<User className="mr-2 h-4 w-4" />
									Profile
								</Button>
							)}

							{/* My Order - Only show if logged in */}
							{isLoggedIn && (
								<Button
									variant="ghost"
									className="justify-start"
									onClick={() => {
										setMenuOpen(false);
										navigate({ to: "/my-orders" });
									}}
								>
									<ShoppingBag className="mr-2 h-4 w-4" />
									My Orders
								</Button>
							)}
							
							{/* Invoices - Only show if logged in */}
							{isLoggedIn && (
								<Button
									variant="ghost"
									className="justify-start"
									onClick={() => {
										setMenuOpen(false);
										navigate({ to: "/invoices" });
									}}
								>
									<Receipt className="mr-2 h-4 w-4" />
									Invoices
								</Button>
							)}

							{/* G.R - Only show if logged in */}
							{isLoggedIn && (
								<Button
									variant="ghost"
									className="justify-start"
									onClick={() => {
										setMenuOpen(false);
										navigate({ to: "/gr" });
									}}
								>
									<ClipboardList className="mr-2 h-4 w-4" />
									G.R
								</Button>
							)}

							{/* About */}
							<Button
								variant="ghost"
								className="justify-start"
								onClick={() => {
									setMenuOpen(false);
									navigate({ to: "/about" });
								}}
							>
								<Info className="mr-2 h-4 w-4" />
								About
							</Button>

							{/* Contact */}
							<Button
								variant="ghost"
								className="justify-start"
								onClick={() => {
									setMenuOpen(false);
									navigate({ to: "/contact" });
								}}
							>
								<Phone className="mr-2 h-4 w-4" />
								Contact
							</Button>

							{/* Visual Aid */}
							<Button
								variant="ghost"
								className="justify-start"
								onClick={() => {
									setMenuOpen(false);
									navigate({ to: "/visual-aid" });
								}}
							>
								<Eye className="mr-2 h-4 w-4" />
								Visual Aid
							</Button>

							{/* Downloads - Parent Menu */}
							<Button
								variant="ghost"
								className="justify-start"
								onClick={() => setDownloadsExpanded(!downloadsExpanded)}
							>
								<Download className="mr-2 h-4 w-4" />
								Downloads
								{downloadsExpanded ? (
									<ChevronDown className="ml-auto h-4 w-4" />
								) : (
									<ChevronRight className="ml-auto h-4 w-4" />
								)}
							</Button>

							{/* Downloads Submenu - Only show when expanded */}
							{downloadsExpanded && (
								<div className="flex flex-col gap-1">
									{/* Price List - Submenu Item */}
									<Button
										variant="ghost"
										className="justify-start pl-12 text-sm"
										onClick={() => {
											setMenuOpen(false);
											navigate({ to: "/price-list" });
										}}
									>
										<FileText className="mr-2 h-3 w-3" />
										Price List
									</Button>

									{/* MRP Price List - Submenu Item */}
									<Button
										variant="ghost"
										className="justify-start pl-12 text-sm"
										onClick={() => {
											setMenuOpen(false);
											navigate({ to: "/mrp-price-list" });
										}}
									>
										<FileText className="mr-2 h-3 w-3" />
										MRP Price List
									</Button>
								</div>
							)}

							{/* Share App */}
							<Button
								variant="ghost"
								className="justify-start"
								onClick={handleShareApp}
							>
								<Share2 className="mr-2 h-4 w-4" />
								Share App
							</Button>

							{/* Logout - Only show if logged in */}
							{isLoggedIn && (
								<>
									<Separator className="my-2" />
									<Button
										variant="default"
										className="justify-start bg-red-500 hover:bg-red-600"
										onClick={handleLogout}
									>
										<LogOut className="mr-2 h-4 w-4" />
										Logout
									</Button>
								</>
							)}
						</nav>
					</SheetContent>
				</Sheet>

				{/* Logo/Brand */}
				<div className="flex items-center gap-2">
					<img src={orangeLogo} alt="Orange Biotech" className="h-9 w-9" />
					<h1 className="text-lg font-bold">Orange Biotech</h1>
				</div>

				{/* Right Icons */}
				<div className="flex items-center gap-2">
					{/*<Button variant="ghost" size="icon" className="text-white hover:bg-orange-600">
						<Search className="h-5 w-5" />
					</Button>*/}
					<NotificationBell />
				</div>
			</div>
		</header>
	);
}
