interface LoadingSpinnerProps {
	size?: "sm" | "md" | "lg" | "xl";
	className?: string;
}

const sizeMap = {
	sm: "h-6 w-6",
	md: "h-8 w-8",
	lg: "h-12 w-12",
	xl: "h-16 w-16",
};

export function LoadingSpinner({ size = "md", className = "" }: LoadingSpinnerProps) {
	return (
		<img
			src="https://biostempharmaapp.bioversalremedies.com/wp-content/themes/orangebio/images/orange-loader.gif"
			alt="Loading..."
			className={`${sizeMap[size]} ${className}`}
		/>
	);
}
