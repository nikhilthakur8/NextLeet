import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
	IconBrandGithub,
	IconBrandLinkedin,
	IconBrandX,
	IconWorld,
} from "@tabler/icons-react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { getContactLink } from "../../api/buddies";
import { CompanyLogo } from "../Sheet/CompanyLogo";
import { DIFFICULTY_COLORS } from "../Sheet/difficulties";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogPortal } from "../ui/dialog";
import { getBuddyInfo } from "./buddyInfo";

const WEB_LINK = /^https?:\/\//i;
const CARD_STYLE = { borderRadius: 24 };
const HIDDEN = { opacity: 0 };
const VISIBLE = { opacity: 1 };
const SOCIALS = [
	{ key: "github", label: "GitHub", icon: IconBrandGithub },
	{ key: "linkedin", label: "LinkedIn", icon: IconBrandLinkedin },
	{ key: "twitter", label: "X", icon: IconBrandX },
	{ key: "portfolio", label: "Website", icon: IconWorld },
];

const ConnectButton = ({ buddyId, name }) => {
	const [connecting, setConnecting] = useState(false);

	const connect = async () => {
		const tab = window.open("", "_blank");
		if (tab) tab.opener = null;
		setConnecting(true);
		try {
			const link = await getContactLink(buddyId);
			if (!WEB_LINK.test(link)) throw new Error("Not a web link");
			if (tab) tab.location.href = link;
			else window.location.href = link;
		} catch {
			tab?.close();
			toast.error(`Couldn't open ${name}'s contact link.`);
		} finally {
			setConnecting(false);
		}
	};

	return (
		<Button
			onClick={connect}
			disabled={connecting}
			className="h-11 flex-1 cursor-pointer rounded-lg bg-yellow-400 text-black hover:bg-yellow-300"
		>
			Connect
		</Button>
	);
};

const Profile = ({ buddy, findCompany }) => {
	const { username, name, avatar, language, solved, levels } = getBuddyInfo(buddy);
	const { _id, description, socialLinks } = buddy;
	const socials = SOCIALS.filter(({ key }) => WEB_LINK.test(socialLinks?.[key]));

	return (
		<>
			<div className="flex items-center gap-4 pr-10">
				<motion.img
					layoutId={`buddy-photo-${_id}`}
					src={avatar}
					alt=""
					referrerPolicy="no-referrer"
					className="size-16 shrink-0 rounded-full bg-neutral-800 object-cover"
				/>
				<div className="min-w-0">
					<DialogPrimitive.Title className="text-xl font-semibold break-words text-neutral-100">
						{name}
					</DialogPrimitive.Title>
					<a
						href={`https://leetcode.com/u/${encodeURIComponent(username)}/`}
						target="_blank"
						rel="noopener noreferrer"
						className="block truncate text-sm text-neutral-400 hover:text-neutral-100"
					>
						@{username} on LeetCode
					</a>
				</div>
			</div>

			<motion.div initial={HIDDEN} animate={VISIBLE} exit={HIDDEN}>
				<DialogPrimitive.Description className="mt-6 text-base leading-relaxed break-words whitespace-pre-line text-neutral-300">
					{description}
				</DialogPrimitive.Description>

				{buddy.companies?.length > 0 && (
					<div className="mt-6">
						<h3 className="text-sm text-neutral-400">Preparing for</h3>
						<ul className="mt-2 flex flex-wrap gap-2">
							{buddy.companies.map(findCompany).map(({ slug, name, website }) => (
								<li key={slug}>
									<Badge
										variant="outline"
										className="gap-2 rounded-full border-neutral-800 py-1.5 pr-3 pl-2 text-sm font-normal text-neutral-100"
									>
									<CompanyLogo website={website} className="size-5 rounded-full" />
									{name}
									</Badge>
								</li>
							))}
						</ul>
					</div>
				)}

				<div className="mt-6 flex justify-between text-sm text-neutral-400">
					<p>
						<span className="font-medium text-neutral-100">
							{solved.toLocaleString("en-IN")}
						</span>{" "}
						solved
					</p>
					<p>Codes in {language}</p>
				</div>
				<dl className="mt-3 grid grid-cols-3 gap-2 text-center">
					{levels.map(({ name: level, count }) => (
						<div
							key={level}
							className="flex flex-col-reverse rounded-xl bg-neutral-900 py-3"
						>
							<dt className={`text-sm ${DIFFICULTY_COLORS[level]}`}>{level}</dt>
							<dd className="text-lg font-semibold text-neutral-100">
								{count.toLocaleString("en-IN")}
							</dd>
						</div>
					))}
				</dl>

				<div className="mt-6 flex items-center gap-1">
					<ConnectButton buddyId={_id} name={name} />
					{socials.map(({ key, label, icon: Icon }) => (
						<Button
							key={key}
							asChild
							variant="ghost"
							size="icon"
							className="size-11 rounded-lg text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 dark:hover:bg-neutral-800"
						>
							<a
								href={socialLinks[key]}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`${name} on ${label}`}
								title={label}
							>
								<Icon className="size-5" />
							</a>
						</Button>
					))}
				</div>
			</motion.div>
		</>
	);
};

export const BuddyProfile = ({ buddy, findCompany, onClose }) => (
	<Dialog open={Boolean(buddy)} onOpenChange={(open) => !open && onClose()}>
		<AnimatePresence>
			{buddy && (
				<DialogPortal key={buddy._id} forceMount>
					<DialogPrimitive.Overlay asChild forceMount>
						<motion.div
							initial={HIDDEN}
							animate={VISIBLE}
							exit={HIDDEN}
							className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
						/>
					</DialogPrimitive.Overlay>
					<div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
						<DialogPrimitive.Content asChild forceMount>
							<motion.div
								layoutId={`buddy-${buddy._id}`}
								style={CARD_STYLE}
								className="pointer-events-auto relative max-h-full w-full max-w-md overflow-y-auto border border-neutral-700 bg-neutral-950 p-6 outline-none"
							>
								<Profile buddy={buddy} findCompany={findCompany} />
								<DialogClose asChild>
									<Button
										variant="ghost"
										size="icon"
										aria-label="Close"
										className="absolute top-4 right-4 cursor-pointer rounded-full text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 dark:hover:bg-neutral-800"
									>
										<X className="size-4" />
									</Button>
								</DialogClose>
							</motion.div>
						</DialogPrimitive.Content>
					</div>
				</DialogPortal>
			)}
		</AnimatePresence>
	</Dialog>
);
