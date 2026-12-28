import { memo } from "react";
import { motion } from "motion/react";
import { CompanyLogo } from "../Sheet/CompanyLogo";
import { CardSpotlight } from "../ui/card-spotlight";
import { getBuddyInfo } from "./buddyInfo";

const CARD_STYLE = { borderRadius: 16 };

export const BuddyCard = memo(({ buddy, findCompany, onOpen }) => {
	const { username, name, avatar, language, solved } = getBuddyInfo(buddy);

	return (
		<CardSpotlight
			as={motion.button}
			type="button"
			layoutId={`buddy-${buddy._id}`}
			layoutDependency={false}
			style={CARD_STYLE}
			onClick={() => onOpen(buddy)}
			aria-haspopup="dialog"
			className="flex h-full w-full cursor-pointer flex-col p-5 text-left outline-none focus-visible:border-neutral-400"
		>
			<span className="relative flex w-full items-center gap-3">
				<motion.img
					layoutId={`buddy-photo-${buddy._id}`}
					layoutDependency={false}
					src={avatar}
					alt=""
					loading="lazy"
					referrerPolicy="no-referrer"
					className="size-12 shrink-0 rounded-full bg-neutral-800 object-cover"
				/>
				<span className="min-w-0">
					<span className="block truncate text-lg leading-6 font-semibold text-neutral-100">
						{name}
					</span>
					<span className="block truncate text-sm text-neutral-500">
						@{username}
					</span>
				</span>
			</span>
			<span className="relative mt-4 mb-5 line-clamp-2 text-sm leading-relaxed break-words text-neutral-400">
				{buddy.description}
			</span>
			{buddy.companies?.length > 0 && (
				<span className="relative mb-4 flex items-center gap-1.5">
					{buddy.companies.map(findCompany).map(({ slug, name, website }) => (
						<span key={slug} title={name}>
							<CompanyLogo website={website} className="size-6 rounded-md" />
							<span className="sr-only">{name}</span>
						</span>
					))}
				</span>
			)}
			<span className="relative mt-auto flex w-full justify-between text-sm text-neutral-400">
				<span>
					<span className="font-medium text-neutral-100">
						{solved.toLocaleString("en-IN")}
					</span>{" "}
					solved
				</span>
				<span>{language}</span>
			</span>
		</CardSpotlight>
	);
});
BuddyCard.displayName = "BuddyCard";
