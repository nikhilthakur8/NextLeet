import { Link } from "react-router-dom";

export function OnThisPage({ chapter, activeId }) {
	const itemClass = (id) =>
		`block py-1 transition-colors ${
			id === activeId ? "text-white" : "text-neutral-400 hover:text-neutral-200"
		}`;

	return (
		<nav aria-label="On this page" className="text-sm">
			<p className="mb-2 font-semibold text-neutral-200">On this page</p>
			<ul>
				{chapter.sections.map(({ slug, title, subheadings }) => (
					<li key={slug}>
						<Link to={`#${slug}`} className={itemClass(slug)}>
							{title}
						</Link>
						<ul className="pl-3.5">
							{subheadings.map((heading) => (
								<li key={heading.slug}>
									<Link
										to={`#${heading.slug}`}
										className={itemClass(heading.slug)}
									>
										{heading.title}
									</Link>
								</li>
							))}
						</ul>
					</li>
				))}
			</ul>
		</nav>
	);
}
