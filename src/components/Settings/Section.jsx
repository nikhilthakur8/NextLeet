import { Link } from "react-router-dom";

export const Section = ({ title, linkLabel, linkTo, children }) => (
	<section>
		<div className="mb-3 flex items-baseline justify-between gap-4">
			<h2 className="text-lg font-semibold text-neutral-100">{title}</h2>
			{linkTo && (
				<Link
					to={linkTo}
					className="text-sm text-neutral-400 hover:text-neutral-100"
				>
					{linkLabel}
				</Link>
			)}
		</div>
		{children}
	</section>
);
