import { useState } from "react";
import { toast } from "sonner";
import { sendFeatureRequest } from "../../api/featureRequests";
import { useUserContext } from "../../context/context";
import { Button } from "../ui/button";
import { Input } from "../ui/text-input";
import { Textarea } from "../ui/textarea";

const EMPTY = { title: "", description: "" };
const FIELD_STYLE =
	"rounded-lg border-neutral-800 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500 focus-visible:border-neutral-500 focus-visible:ring-0 dark:bg-neutral-900";

export const FeatureRequestForm = ({ onSent, children }) => {
	const { userData } = useUserContext();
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
			onSent();
		} catch {
			toast.error("Couldn't send it. Please try again.");
		} finally {
			setSending(false);
		}
	};

	return (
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
				{children}
				<Button
					type="submit"
					disabled={sending}
					className="ml-auto h-9 cursor-pointer rounded-lg bg-neutral-100 px-4 text-black hover:bg-neutral-300"
				>
					Send
				</Button>
			</div>
		</form>
	);
};
