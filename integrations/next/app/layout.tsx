import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./style.css";

export const metadata: Metadata = {
	title: "Web3D Kit · Next.js model viewer",
	description:
		"Explore a self-hosted, interactive Web3D Studio export embedded in a Next.js page.",
	robots: { index: false },
	icons: { icon: "data:," },
};

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
