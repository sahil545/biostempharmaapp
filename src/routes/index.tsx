import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { RegistrationForm } from "@/components/RegistrationForm";
import { LoginForm } from "@/components/LoginForm";
import { isAuthenticated } from "@/services/auth";
import { getHomeBanners, type Banner } from "@/services/banners";
import { getSpecialOffers, getNewLaunchProducts, type OfferProduct } from "@/services/offers";
import { useCart } from "@/contexts/CartContext";
import {
	Info,
	Package,
	Eye,
	Sparkles,
	Calculator,
	Tag,
	TrendingUp,
	Calendar,
	Phone,
	Loader2,
} from "lucide-react";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	const navigate = useNavigate();
	const { loadCartFromServer } = useCart();
	const [activeTab, setActiveTab] = useState("home");
	const [carouselApi, setCarouselApi] = useState<CarouselApi>();
	const [current, setCurrent] = useState(0);
	const [showRegistration, setShowRegistration] = useState(false);
	const [showLogin, setShowLogin] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
	const [banners, setBanners] = useState<Banner[]>([]);
	const [bannersLoading, setBannersLoading] = useState(true);
	const [offerProducts, setOfferProducts] = useState<OfferProduct[]>([]);
	const [offersLoading, setOffersLoading] = useState(true);
	const [newLaunchProducts, setNewLaunchProducts] = useState<OfferProduct[]>([]);
	const [newLaunchLoading, setNewLaunchLoading] = useState(true);

	useEffect(() => {
		if (!carouselApi) return;

		const autoplay = setInterval(() => {
			carouselApi.scrollNext();
		}, 3000);

		carouselApi.on("select", () => {
			setCurrent(carouselApi.selectedScrollSnap());
		});

		return () => clearInterval(autoplay);
	}, [carouselApi]);

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
		// Load cart from server after successful login
		loadCartFromServer();
	};

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
	};
	
	const handleProductClick = (productId: number) => {
		if (!isLoggedIn) {
			setShowRegistration(true);
		} else {
			navigate({ to: "/product/$productId", params: { productId: String(productId) } });
		}
	};

	const quickActions = [
		{ icon: Info, label: "About Us", color: "bg-blue-100 text-blue-600" },
		{ icon: Package, label: "Products", color: "bg-green-100 text-green-600" },
		{ icon: Eye, label: "Visual Aid", color: "bg-purple-100 text-purple-600" },
		{ icon: Sparkles, label: "New Launch", color: "bg-pink-100 text-pink-600" },
		{ icon: Calculator, label: "Calculator", color: "bg-yellow-100 text-yellow-600" },
		{ icon: Tag, label: "Offer", color: "bg-red-100 text-red-600" },
		{ icon: TrendingUp, label: "Promotional", color: "bg-indigo-100 text-indigo-600" },
		{ icon: Calendar, label: "Upcoming", color: "bg-teal-100 text-teal-600" },
	];

	const deals = [
		{
			title: "UP TO 50% OFF",
			subtitle: "Special Monsoon Offers",
			badge: "Limited Time",
			bgColor: "bg-gradient-to-br from-purple-400 to-purple-600",
		},
		{
			title: "NEW ARRIVALS",
			subtitle: "Latest Pharmaceutical Products",
			badge: "Just Launched",
			bgColor: "bg-gradient-to-br from-blue-400 to-blue-600",
		},
		{
			title: "BULK ORDERS",
			subtitle: "Get Extra Discounts",
			badge: "B2B Special",
			bgColor: "bg-gradient-to-br from-green-400 to-green-600",
		},
	];

	const divisions = [
		{
			name: "Coskin Care",
			subtitle: "Derma Care Division",
			image: "https://biostempharmaapp.bioversalremedies.com/wp-content/themes/orangebio/images/coskincare.jpg",
			bgColor: "bg-pink-50",
		},
		{
			name: "Koro Lifecare",
			subtitle: "Cardiac & Diabetic Division",
			image: "https://biostempharmaapp.bioversalremedies.com/wp-content/themes/orangebio/images/korolifecare.jpg",
			bgColor: "bg-blue-50",
		},
	];

	const newLaunches = [
		{ name: "Derma Glow Plus", type: "Skin Care Tablets" },
		{ name: "CardioMax 500", type: "Cardiac Support" },
		{ name: "GlucoBalance Pro", type: "Diabetic Care" },
		{ name: "VitaBoost Forte", type: "Multivitamin" },
	];

	// Fetch banners on mount
	useEffect(() => {
		const fetchBanners = async () => {
			setBannersLoading(true);
			const response = await getHomeBanners();
			setBanners(response.data);
			setBannersLoading(false);
		};
		fetchBanners();
	}, []);

	// Fetch special offers on mount
	useEffect(() => {
		const fetchOffers = async () => {
			setOffersLoading(true);
			const response = await getSpecialOffers();
			if (response.status === 1) {
				setOfferProducts(response.products);
			}
			setOffersLoading(false);
		};
		fetchOffers();
	}, []);

	// Fetch new launch products on mount
	useEffect(() => {
		const fetchNewLaunch = async () => {
			setNewLaunchLoading(true);
			const response = await getNewLaunchProducts();
			if (response.status === 1) {
				setNewLaunchProducts(response.products);
			}
			setNewLaunchLoading(false);
		};
		fetchNewLaunch();
	}, []);

	return (
		<div className="min-h-screen bg-gray-50 pb-20">
			{/* Mobile Header */}
			<MobileHeader
				onLoginClick={() => setShowLogin(true)}
				onRegisterClick={() => setShowRegistration(true)}
				onLogoutSuccess={handleLogoutSuccess}
			/>

			{/* Hero Banner Carousel */}
			<section className="bg-white">
				{bannersLoading ? (
					<div className="h-48 flex items-center justify-center bg-gray-100">
								<Loader2 className="h-8 w-8 animate-spin text-purple-600" />
					</div>
				) : banners.length > 0 ? (
					<>
						<Carousel setApi={setCarouselApi} opts={{ loop: true }} className="w-full">
							<CarouselContent>
								{banners.map((banner) => (
									<CarouselItem key={banner.id}>
										<div className="relative h-48 w-full overflow-hidden bg-gray-100">
											<img
												src={banner.image}
												alt={`Banner ${banner.id}`}
												className="h-full w-full object-cover"
												onError={(e) => {
													const target = e.target as HTMLImageElement;
													target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect fill='%23f97316' width='400' height='200'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='20' fill='white'%3EBanner Image%3C/text%3E%3C/svg%3E";
												}}
											/>
										</div>
									</CarouselItem>
								))}
							</CarouselContent>
						</Carousel>
						<div className="flex justify-center gap-2 py-3 bg-white">
							{banners.map((_, index) => (
								<div
									key={index}
									className={`h-2 w-2 rounded-full transition-all ${
										current === index ? "bg-purple-600 w-6" : "bg-gray-300"
									}`}
								/>
							))}
						</div>
					</>
				) : (
					<div className="h-48 flex items-center justify-center bg-gray-100 text-gray-500">
						No banners available
					</div>
				)}
			</section>

			{/* Quick Action Icon Grid */}
			<section className="px-4 py-6 bg-white mt-2">
				<h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
				<div className="grid grid-cols-4 gap-4">
					{quickActions.map((action, index) => {
						const Icon = action.icon;
						return (
							<button
								key={index}
								className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
								onClick={() => {
									if (action.label === "Products") {
										navigate({ to: "/products" });
									} else if (action.label === "Offer") {
										navigate({ to: "/deals-offers" });
									} else if (action.label === "New Launch") {
										navigate({ to: "/new-launch" });
									} else if (action.label === "Visual Aid") {
										navigate({ to: "/visual-aid" });
									} else if (action.label === "About Us") {
										navigate({ to: "/about" });
									} else if (action.label === "Upcoming") {
										navigate({ to: "/upcoming" });
									} else if (action.label === "Promotional") {
										navigate({ to: "/promotional" });
									} else if (action.label === "Calculator") {
										navigate({ to: "/ptr-pts" });
									}
								}}
							>
								<div className={`${action.color} p-3 rounded-full`}>
									<Icon className="h-6 w-6" />
								</div>
								<span className="text-xs text-center font-medium text-gray-700">
									{action.label}
								</span>
							</button>
						);
					})}
				</div>
			</section>

			{/* Deal & Offers Section */}
			<section className="py-6 bg-gray-50">
				<div className="px-4 mb-4 flex justify-between items-center">
					<h2 className="text-lg font-semibold">Deals & Offers</h2>
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate({ to: "/deals-offers" })}
					className="text-purple-600 hover:text-purple-700 text-xs"
					>
						View All
					</Button>
				</div>
				{offersLoading ? (
					<div className="flex justify-center py-8">
					<Loader2 className="h-8 w-8 animate-spin text-purple-600" />
					</div>
				) : offerProducts.length > 0 ? (
					<div className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide snap-x snap-mandatory touch-pan-x">
						{offerProducts.map((product) => (
							<Card
								key={product.id}
								className="min-w-[160px] border shadow-sm cursor-pointer hover:shadow-lg transition-shadow snap-start"
								onClick={() => handleProductClick(product.id)}
							>
								<CardContent className="p-3">
									<div className="bg-gray-100 rounded-lg h-40 mb-3 flex items-center justify-center overflow-hidden">
										<img
											src={product.image}
											alt={product.title}
											className="h-full w-full object-cover"
											onError={(e) => {
												const target = e.target as HTMLImageElement;
												target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect fill='%23f97316' width='160' height='160'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='white'%3EProduct%3C/text%3E%3C/svg%3E";
											}}
										/>
									</div>
									<h3 className="font-semibold text-sm text-gray-800 line-clamp-2">
										{product.title}
									</h3>
									<Badge className="mt-2 bg-red-100 text-red-700 hover:bg-red-100 text-xs">
										Special Offer
									</Badge>
								</CardContent>
							</Card>
						))}
					</div>
				) : (
					<div className="text-center py-8 text-gray-500">
						<p>No offers available</p>
					</div>
				)}
			</section>

			{/* Our Divisions Section */}
			<section className="px-4 py-6 bg-white">
				<h2 className="text-lg font-semibold mb-4">Our Divisions</h2>
				<div className="grid grid-cols-2 gap-3">
					{divisions.map((division, index) => (
						<Card key={index} className="border shadow-sm">
							<CardContent className={`${division.bgColor} p-2 rounded-lg`}>
								<img src={division.image} className="w-full h-12 object-cover rounded-lg mb-2" />
								{/*<h3 className="text-lg font-bold text-gray-800">{division.name}</h3>
								<p className="text-sm text-gray-600">{division.subtitle}</p>*/}
							</CardContent>
						</Card>
					))}
				</div>
			</section>

			{/* New Launch Section */}
			<section className="py-6 bg-gray-50">
				<div className="px-4 mb-4 flex justify-between items-center">
					<h2 className="text-lg font-semibold">New Launch</h2>
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate({ to: "/new-launch" })}
					className="text-purple-600 hover:text-purple-700 text-xs"
					>
						View All
					</Button>
				</div>
				{newLaunchLoading ? (
					<div className="flex justify-center py-8">
					<Loader2 className="h-8 w-8 animate-spin text-purple-600" />
					</div>
				) : newLaunchProducts.length > 0 ? (
					<div className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide snap-x snap-mandatory touch-pan-x">
						{newLaunchProducts.map((product) => (
							<Card
								key={product.id}
								className="min-w-[160px] border shadow-sm cursor-pointer hover:shadow-lg transition-shadow snap-start"
								onClick={() => handleProductClick(product.id)}
							>
								<CardContent className="p-3">
									<div className="bg-gray-100 rounded-lg h-40 mb-3 flex items-center justify-center overflow-hidden">
										<img
											src={product.image}
											alt={product.title}
											className="h-full w-full object-cover"
											onError={(e) => {
												const target = e.target as HTMLImageElement;
												target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect fill='%23f97316' width='160' height='160'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='white'%3EProduct%3C/text%3E%3C/svg%3E";
											}}
										/>
									</div>
									<h3 className="font-semibold text-sm text-gray-800 line-clamp-2">
										{product.title}
									</h3>
									<Badge className="mt-2 bg-green-100 text-green-700 hover:bg-green-100 text-xs">
										New Launch
									</Badge>
								</CardContent>
							</Card>
						))}
					</div>
				) : (
					<div className="text-center py-8 text-gray-500">
						<p>No new launches available</p>
					</div>
				)}
			</section>

			{/* Floating Action Button */}
			<Button
				size="icon"
					className="fixed bottom-24 right-4 h-14 w-14 rounded-full bg-purple-600 shadow-lg hover:bg-purple-700 z-40"
			>
				<Phone className="h-6 w-6" />
			</Button>

			{/* Mobile Footer */}
			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />

			{/* Login Dialog */}
			<Dialog open={showLogin} onOpenChange={setShowLogin}>
				<DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0">
					<LoginForm
						onSuccess={handleLoginSuccess}
						onCancel={() => setShowLogin(false)}
						onSwitchToRegister={() => {
							setShowLogin(false);
							setShowRegistration(true);
						}}
					/>
				</DialogContent>
			</Dialog>

			{/* Registration Dialog */}
			<Dialog open={showRegistration} onOpenChange={setShowRegistration}>
				<DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0">
					<RegistrationForm
						onSuccess={() => {
							setShowRegistration(false);
							setShowLogin(true);
						}}
						onCancel={() => setShowRegistration(false)}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}
