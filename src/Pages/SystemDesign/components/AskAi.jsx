import { ArrowUpRight, Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AI_CHATS } from "../aiChats";

const MAX_CONTEXT = 4000; // characters; the prompt travels in a URL

export function AskAi({ topic, getText, iconOnly = false, className = "" }) {
	const getPrompt = (text) =>
		`Explain the system design concept "${topic}" in brief: ${text}`;

	const openChat = ({ url }) => {
		const prompt = getPrompt(getText().slice(0, MAX_CONTEXT));
		window.open(url + encodeURIComponent(prompt), "_blank");
	};

	const copyPrompt = () =>
		navigator.clipboard.writeText(getPrompt(getText())).then(
			() => toast.success("Copied. Paste it into any AI chat."),
			() => toast.error("Could not copy")
		);

	return (
		<DropdownMenu modal={false}>
			<DropdownMenuTrigger
				aria-label={`Ask AI about ${topic}`}
				className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-900 text-xs text-neutral-200 transition hover:bg-neutral-800 ${
					iconOnly ? "p-1.5" : "px-3 py-1.5"
				} ${className}`}
			>
				<Sparkles className="size-3.5" />
				{!iconOnly && "Ask AI"}
			</DropdownMenuTrigger>
			<DropdownMenuContent
				align="end"
				className="w-56 border-neutral-800 bg-neutral-950 text-neutral-200"
			>
				{AI_CHATS.map((chat) => (
					<MenuRow
						key={chat.name}
						icon={
							<svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd">
								<path d={chat.logo} />
							</svg>
						}
						onSelect={() => openChat(chat)}
					>
						{chat.name}
						<ArrowUpRight className="ml-auto size-3.5 text-neutral-500" />
					</MenuRow>
				))}
				<DropdownMenuSeparator className="bg-neutral-800" />
				<MenuRow icon={<Copy />} onSelect={copyPrompt}>
					Copy for any other AI
				</MenuRow>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

function MenuRow({ icon, onSelect, children }) {
	return (
		<DropdownMenuItem
			onSelect={onSelect}
			className="cursor-pointer gap-2.5 focus:bg-neutral-800 focus:text-white"
		>
			<span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-neutral-800 text-neutral-300 [&>svg]:size-3.5">
				{icon}
			</span>
			{children}
		</DropdownMenuItem>
	);
}
