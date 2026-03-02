import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, FileText, ExternalLink, Copy, Camera, ImagePlus, X } from "lucide-react";
import { submitPOPayment } from "@/services/payment";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { isAuthenticated } from "@/services/auth";

// Search params for payment data
type PaymentSearch = {
	type?: string;
	amount?: string;
	pdf_url?: string;
	payment_types?: string;
};

export const Route = createFileRoute("/payment/$poNumber")({
	component: PaymentPage,
	validateSearch: (search: Record<string, unknown>): PaymentSearch => {
		return {
			type: search.type as string,
			amount: search.amount as string,
			pdf_url: search.pdf_url as string,
			payment_types: search.payment_types as string,
		};
	},
});

function PaymentPage() {
	const navigate = useNavigate();
	const params = Route.useParams();
	const searchParams = Route.useSearch();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const cameraInputRef = useRef<HTMLInputElement>(null);

	const poNumber = params.poNumber;

	// Parse payment types from JSON string
	const paymentTypes = searchParams.payment_types
		? JSON.parse(searchParams.payment_types)
		: [];

	const [selectedPaymentType, setSelectedPaymentType] = useState<string>(
		paymentTypes[0] || "full",
	);
	const [utrNumber, setUtrNumber] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);

	const handleViewPDF = () => {
		if (searchParams.pdf_url) {
			window.open(searchParams.pdf_url, "_blank");
		} else {
			toast.error("PDF URL not available");
		}
	};

	const handleCopyUPI = () => {
		navigator.clipboard.writeText("payments@orangebiotech");
		toast.success("UPI ID copied to clipboard");
	};

	const handleFileSelected = (file: File | null) => {
		if (!file) return;

		// Validate file type
		const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
		if (!allowedTypes.includes(file.type)) {
			toast.error("Invalid file type", {
				description: "Only JPG, JPEG, and PNG images are allowed",
			});
			return;
		}

		setSelectedFile(file);
		const url = URL.createObjectURL(file);
		setPreviewUrl(url);
	};

	const handleGalleryPick = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0] ?? null;
		handleFileSelected(file);
		// Reset so same file can be re-selected
		e.target.value = "";
	};

	const handleRemoveImage = () => {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		setSelectedFile(null);
		setPreviewUrl(null);
	};

	const handleSubmitPayment = async () => {
		// Check if user is authenticated
		if (!isAuthenticated()) {
			toast.error("Authentication required", {
				description: "Please log in to submit payment",
			});
			return;
		}

		// Skip UTR validation if payment type is credit
		if (selectedPaymentType !== "credit" && !utrNumber.trim()) {
			toast.error("Please enter UTR number");
			return;
		}

		setIsSubmitting(true);

		try {
			console.log("🔄 Submitting payment with data:", {
				po_number: poNumber,
				amount: searchParams.amount || "0",
				utr_number: utrNumber,
				payment_type: selectedPaymentType,
				has_screenshot: !!selectedFile,
			});

			const response = await submitPOPayment({
				po_number: poNumber,
				amount: searchParams.amount || "0",
				utr_number: utrNumber,
				payment_type: selectedPaymentType,
				payment_screenshot: selectedFile,
			});

			console.log("📥 Payment response:", response);

			if (response.status === 1) {
				toast.success("Payment submitted successfully", {
					description: response.message,
				});
				navigate({ to: "/my-orders" });
			} else {
				toast.error("Payment submission failed", {
					description: response.message,
				});
			}
		} catch (error) {
			console.error("❌ Payment submission error:", error);
			toast.error("Failed to submit payment", {
				description: "Please try again later",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	const isCredit = selectedPaymentType === "credit";

	return (
		<div className="min-h-screen bg-gray-50 pb-6">
			{/* Header */}
			<div className="bg-purple-600 text-white p-4 sticky top-0 z-10 shadow-md">
				<div className="flex items-center gap-3">
					<Button
						variant="ghost"
						size="icon"
						className="text-white hover:bg-purple-700"
						onClick={() => navigate({ to: "/" })}
					>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">PO Payment</h1>
				</div>
			</div>

			<div className="p-4 space-y-4">
				{/* PO Details Card */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Purchase Order Details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<Label className="text-sm text-gray-600">Purchase Order ID</Label>
							<div className="flex items-center gap-2 mt-1">
								<Badge variant="outline" className="text-base font-mono">
									{poNumber}
								</Badge>
							</div>
						</div>

						<div>
							<Label className="text-sm text-gray-600">Amount to Pay</Label>
							<p className="text-2xl font-bold text-purple-600 mt-1">
								₹{searchParams.amount || "0"}
							</p>
						</div>

						{searchParams.pdf_url && (
							<Button
								variant="outline"
								className="w-full"
								onClick={handleViewPDF}
							>
								<FileText className="h-4 w-4 mr-2" />
								View / Download PDF
								<ExternalLink className="h-4 w-4 ml-2" />
							</Button>
						)}
					</CardContent>
				</Card>

				{/* UPI Payment Information - Hide when payment type is credit */}
				{!isCredit && (
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">UPI Payment Information</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
								<Label className="text-sm text-gray-600 block mb-2">
									Send payment to this UPI ID:
								</Label>
								<div className="flex items-center gap-2">
									<code className="text-lg font-semibold text-blue-700 flex-1">
										payments@orangebiotech
									</code>
									<Button
										size="icon"
										variant="outline"
										onClick={handleCopyUPI}
										className="shrink-0"
									>
										<Copy className="h-4 w-4" />
									</Button>
								</div>
								<div className="flex justify-center mt-4">
									<img
										src="https://biostempharmaapp.bioversalremedies.com/wp-content/themes/orangebio/images/orange_scanner.jpg"
										alt="Orange Biotech UPI QR Code"
										className="w-180 h-40 object-contain rounded-lg border border-blue-200"
									/>
								</div>
							</div>

							<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
								<p className="text-sm text-yellow-800">
									<strong>Note:</strong> After making the payment, please enter
									the UTR number below and attach screenshot of payment to
									confirm your payment.
								</p>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Payment Type Selection */}
				{paymentTypes.length > 0 && (
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">Payment Type</CardTitle>
						</CardHeader>
						<CardContent>
							<RadioGroup
								value={selectedPaymentType}
								onValueChange={(val) => {
									setSelectedPaymentType(val);
									// Clear screenshot when switching to credit
									if (val === "credit") {
										handleRemoveImage();
									}
								}}
							>
								{paymentTypes.includes("credit") && (
									<div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50">
										<RadioGroupItem value="credit" id="credit" />
										<Label htmlFor="credit" className="flex-1 cursor-pointer">
											<div>
												<p className="font-medium">Pay on Credit</p>
												<p className="text-sm text-gray-600">
													Payment will be adjusted in credit account
												</p>
											</div>
										</Label>
									</div>
								)}

								{paymentTypes.includes("full") && (
									<div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50 mt-3">
										<RadioGroupItem value="full" id="full" />
										<Label htmlFor="full" className="flex-1 cursor-pointer">
											<div>
												<p className="font-medium">Pay Full Amount</p>
												<p className="text-sm text-gray-600">
													Complete payment of ₹{searchParams.amount || "0"}
												</p>
											</div>
										</Label>
									</div>
								)}

								{paymentTypes.includes("partial") && (
									<div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50 mt-3">
										<RadioGroupItem value="partial" id="partial" />
										<Label htmlFor="partial" className="flex-1 cursor-pointer">
											<div>
												<p className="font-medium">Pay Partial Amount</p>
												<p className="text-sm text-gray-600">
													Make a partial payment towards ₹
													{searchParams.amount || "0"}
												</p>
											</div>
										</Label>
									</div>
								)}
							</RadioGroup>
						</CardContent>
					</Card>
				)}

				{/* UTR Number Input - Hide when payment type is credit */}
				{!isCredit && (
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">UTR Number</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div>
								<Label htmlFor="utr">Enter UTR Number</Label>
								<Input
									id="utr"
									type="text"
									placeholder="e.g., AXIS123456789"
									value={utrNumber}
									onChange={(e) => setUtrNumber(e.target.value)}
									className="mt-2"
									disabled={isSubmitting}
								/>
								<p className="text-xs text-gray-600 mt-2">
									You can find the UTR number in your payment confirmation
									message or transaction history
								</p>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Payment Screenshot - Hide when payment type is credit */}
				{!isCredit && (
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">Payment Screenshot</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{/* Hidden file inputs */}
							<input
								ref={fileInputRef}
								type="file"
								accept="image/jpg,image/jpeg,image/png"
								className="hidden"
								onChange={handleGalleryPick}
							/>
							<input
								ref={cameraInputRef}
								type="file"
								accept="image/jpg,image/jpeg,image/png"
								capture="environment"
								className="hidden"
								onChange={handleGalleryPick}
							/>

							{previewUrl ? (
								/* Image Preview */
								<div className="relative">
									<img
										src={previewUrl}
										alt="Payment screenshot preview"
										className="w-full rounded-lg border border-gray-200 object-contain max-h-64"
									/>
									<Button
										size="icon"
										variant="destructive"
										className="absolute top-2 right-2 h-7 w-7"
										onClick={handleRemoveImage}
										disabled={isSubmitting}
									>
										<X className="h-4 w-4" />
									</Button>
									<p className="text-xs text-gray-500 mt-1 text-center">
										{selectedFile?.name}
									</p>
								</div>
							) : (
								/* Upload Buttons */
								<div className="space-y-2">
									<p className="text-sm text-gray-600">
										Attach a screenshot of your payment for faster verification.
									</p>
									<div className="flex gap-2">
										<Button
											variant="outline"
											className="flex-1"
											onClick={() => fileInputRef.current?.click()}
											disabled={isSubmitting}
										>
											<ImagePlus className="h-4 w-4 mr-2" />
											Gallery
										</Button>
										<Button
											variant="outline"
											className="flex-1"
											onClick={() => cameraInputRef.current?.click()}
											disabled={isSubmitting}
										>
											<Camera className="h-4 w-4 mr-2" />
											Camera
										</Button>
									</div>
									<p className="text-xs text-gray-400">
										Allowed formats: JPG, JPEG, PNG
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				)}

				{/* Submit Button */}
				<Card>
					<CardContent className="pt-6">
						<Button
							className="w-full bg-purple-600 hover:bg-purple-700"
							size="lg"
							onClick={handleSubmitPayment}
							disabled={
								isSubmitting ||
								(!isCredit && !utrNumber.trim())
							}
						>
							{isSubmitting ? (
								<>
									<LoadingSpinner size="sm" className="mr-2" />
									Submitting Payment...
								</>
							) : (
								"Submit Payment"
							)}
						</Button>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
