import { src, title } from "../generated/site";
import { Web3DViewer } from "../generated/Web3DViewer";

export default function Page() {
	return (
		<main>
			<header>
				<h1>
					Web3D Kit <span>Next.js example</span>
				</h1>
				<a href={src}>Open standalone</a>
			</header>
			<Web3DViewer src={src} title={title} loading="eager" />
		</main>
	);
}
