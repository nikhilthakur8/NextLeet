import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

export function TurnstileCheck({ ref, onToken }) {
	const [failed, setFailed] = useState(false);

	return (
		<div>
			<Turnstile
				ref={ref}
				siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
				options={{ theme: "dark", size: "flexible" }}
				onSuccess={(token) => {
					setFailed(false);
					onToken(token);
				}}
				onExpire={() => onToken("")}
				onError={() => {
					setFailed(true);
					onToken("");
				}}
			/>
			{failed && (
				<p className="mt-1 text-sm text-red-500">
					Security check failed to load. Refresh the page and try again.
				</p>
			)}
		</div>
	);
}
