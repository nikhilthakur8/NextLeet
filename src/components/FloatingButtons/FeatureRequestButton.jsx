import { useState } from "react";
import { Link } from "react-router-dom";
import { IconMessageCircleFilled } from "@tabler/icons-react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { sendFeatureRequest } from "../../api/featureRequests";
import { useUserContext } from "../../context/context";
import { cn } from "../../service/utils";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Input } from "../ui/text-input";
import { Textarea } from "../ui/textarea";
import { FloatingButton } from "./FloatingButton";

const EMPTY = { title: "", description: "" };
const ICON_STYLE = "absolute size-6 transition duration-200 motion-reduce:transition-none";
const FIELD_STYLE =
	"rounded-lg border-neutral-800 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500 focus-visible:border-neutral-500 focus-visible:ring-0 dark:bg-neutral-900";

export const FeatureRequestButton = () => {
	const { userData } = useUserContext();
	const [open, setOpen] = useState(false);
	const [request, setRequest] = useState(EMPTY);
	const [sending, setSending] = useState(false);

	const change = ({ target }) =>
		setRequest((prev) => ({ ...prev, [target.name]: target.value }));

	const send = async (event) => {
		event.preventDefault();
		setSending(true);
		try {
			await sendFeatureRequest({ ...request, email: userData?.user?.email });
			toast.success("Thanks! We got your request.");
			setRequest(EMPTY);
			setOpen(false);
		} catch {
			toast.error("Couldn't send it. Please try again.");
		} finally {
			setSending(false);
		}
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<FloatingButton
					label="Suggest a feature"
					className="relative size-12 bg-yellow-400 text-black shadow-lg shadow-black/50 hover:bg-yellow-300"
				>
					<IconMessageCircleFilled
						className={cn(ICON_STYLE, open && "scale-50 rotate-90 opacity-0")}
					/>
					<X
						className={cn(ICON_STYLE, !open && "scale-50 -rotate-90 opacity-0")}
					/>
				</FloatingButton>
			</PopoverTrigger>
			<PopoverContent
				side="top"
				align="end"
				sideOffset={12}
				className="w-80 max-w-[calc(100vw-2.5rem)] rounded-xl border-neutral-800 bg-neutral-950 p-5 text-neutral-300"
			>
				<h2 className="text-lg font-semibold text-neutral-100">
					What should we build?
				</h2>
				<form onSubmit={send} className="mt-4 space-y-3">
					<Input
						name="title"
						value={request.title}
						onChange={change}
						placeholder="Your idea"
						aria-label="Your idea"
						maxLength={100}
						required
						className={`h-10 ${FIELD_STYLE}`}
					/>
					<Textarea
						name="description"
						value={request.description}
						onChange={change}
						placeholder="How would it help you?"
						aria-label="How would it help you?"
						maxLength={1000}
						required
						className={`max-h-48 min-h-24 resize-none ${FIELD_STYLE}`}
					/>
					<div className="flex items-center justify-between pt-1">
						<Link
							to="/feature-requests"
							onClick={() => setOpen(false)}
							className="text-sm text-neutral-400 hover:text-neutral-100"
						>
							See all requests
						</Link>
						<Button
							type="submit"
							disabled={sending}
							className="h-9 cursor-pointer rounded-lg bg-neutral-100 px-4 text-black hover:bg-neutral-300"
						>
							Send
						</Button>
					</div>
				</form>
			</PopoverContent>
		</Popover>
	);
};
