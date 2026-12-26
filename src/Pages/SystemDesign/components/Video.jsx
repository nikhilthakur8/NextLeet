import { useState } from "react";
import { Play } from "lucide-react";

const frameClass =
	"mb-8 block aspect-video w-full overflow-hidden rounded-lg border border-neutral-800";

// The YouTube player loads only after a click, so it doesn't slow the page down.
export function Video({ id, title }) {
	const [playing, setPlaying] = useState(false);

	if (playing) {
		return (
			<iframe
				className={frameClass}
				src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
				title={`${title} video`}
				allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
				referrerPolicy="strict-origin-when-cross-origin"
				allowFullScreen
			/>
		);
	}
	return (
		<button
			onClick={() => setPlaying(true)}
			aria-label={`Play video: ${title}`}
			className={`${frameClass} group relative cursor-pointer`}
		>
			<img
				src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
				alt=""
				className="size-full object-cover transition-opacity group-hover:opacity-80"
			/>
			<span className="absolute inset-0 m-auto flex h-12 w-16 items-center justify-center rounded-xl bg-red-600">
				<Play className="size-6 fill-white text-white" />
			</span>
		</button>
	);
}
