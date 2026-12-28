import { AnimatedTooltip } from "../ui/animated-tooltip";
import { TooltipProvider } from "../ui/tooltip";
import { getBuddyInfo } from "./buddyInfo";

export const BuddyFaces = ({ buddies, onOpen }) => (
	<TooltipProvider delayDuration={0}>
		<div className="mt-7 flex h-12 justify-center -space-x-3">
			{buddies.map((buddy) => {
				const { name, avatar, language, solved } = getBuddyInfo(buddy);
				return (
					<AnimatedTooltip
						key={buddy._id}
						title={name}
						description={`${solved.toLocaleString("en-IN")} solved · ${language}`}
					>
						<button
							type="button"
							onClick={() => onOpen(buddy)}
							aria-label={`See ${name}'s profile`}
							className="relative size-12 cursor-pointer rounded-full border-2 border-black bg-neutral-800 transition-transform outline-none hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:border-neutral-300"
						>
							<img
								src={avatar}
								alt=""
								referrerPolicy="no-referrer"
								className="size-full rounded-full object-cover"
							/>
						</button>
					</AnimatedTooltip>
				);
			})}
		</div>
	</TooltipProvider>
);
