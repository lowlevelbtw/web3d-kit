export type Web3DViewerProps = {
	/** A trusted static viewer under this site's origin, e.g. /product/index.html */
	src: `/${string}`;
	/** Identify the product and purpose for assistive technology. */
	title: string;
	loading?: "lazy" | "eager";
	className?: string;
};

export function Web3DViewer({
	src,
	title,
	loading = "lazy",
	className,
}: Web3DViewerProps) {
	if (
		!/^\/[a-zA-Z0-9_-][a-zA-Z0-9_./-]*(?:\?[a-zA-Z0-9_=&-]+)?$/.test(src) ||
		src.includes("..")
	) {
		throw new Error("Use a local viewer path such as /product/index.html");
	}
	if (!title.trim()) throw new Error("Provide a descriptive viewer title");
	return (
		<iframe
			title={title}
			src={src}
			loading={loading}
			referrerPolicy="no-referrer"
			allowFullScreen
			className={className}
			style={{
				display: "block",
				border: 0,
				width: "100%",
				height: "100%",
				minHeight: "22rem",
			}}
		/>
	);
}
