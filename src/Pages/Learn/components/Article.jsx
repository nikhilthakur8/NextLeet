import { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AskAi } from "./AskAi";
import { ImageViewer } from "./ImageViewer";

// React rewrites innerHTML on every render, which reloads images and clears the
// text selection, so render each block again only when its html changes.
const Html = memo(({ html }) => (
	<div dangerouslySetInnerHTML={{ __html: html }} />
));
Html.displayName = "Html";

function copyCode(button) {
	const code = button.closest(".code-block").querySelector("code").textContent;
	navigator.clipboard.writeText(code).then(
		() => {
			button.dataset.copied = "";
			setTimeout(() => delete button.dataset.copied, 2000);
		},
		() => toast.error("Could not copy")
	);
}

export function Article({ title, content }) {
	const [image, setImage] = useState(null);
	const navigate = useNavigate();

	const handleClick = (event) => {
		const { tagName, src, alt } = event.target;
		if (tagName === "IMG") return setImage({ src, alt });
		if (event.target.matches(".copy-code")) return copyCode(event.target);
		const href = event.target.closest("a")?.getAttribute("href");
		if (!href?.startsWith("/learn/")) return;
		event.preventDefault();
		navigate(href);
	};

	return (
		<>
			<div className="sd-article" onClick={handleClick}>
				<Html html={content.intro} />
				{content.sections.map(({ slug, title: heading, html }) => (
					<section key={slug} className="group">
						<div className="flex items-baseline justify-between gap-3">
							<h2 id={slug}>{heading}</h2>
							<AskAi
								iconOnly
								topic={heading}
								getText={() => document.getElementById(slug).closest("section").innerText}
								className="max-lg:hidden opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
							/>
						</div>
						<Html html={html} />
					</section>
				))}
			</div>

			{image && (
				<ImageViewer
					image={image}
					caption={title}
					onClose={() => setImage(null)}
				/>
			)}
		</>
	);
}
