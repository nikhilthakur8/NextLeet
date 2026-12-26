import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { imageSize } from "image-size";
import { Marked } from "marked";

const CONTENT_DIR = path.resolve("src/content/system-design");
const INDEX_MODULE = "virtual:system-design-chapters";
const TOPICS_MODULE = "virtual:system-design-topics";
const SITE = "https://nextleet.com";
const MAX_IMAGE_HEIGHT = 580; // px, keeps tall diagrams on one screen

const isChapter = (file) => file.startsWith(CONTENT_DIR) && file.endsWith(".md");
const escapeHtml = (text) =>
	text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function createMarkdown(slug, slugger, onSubheading) {
	return new Marked({
		renderer: {
			heading({ tokens, depth, text }) {
				const id = slugger.slug(text);
				const label = this.parser.parseInline(tokens);
				if (depth === 3) onSubheading({ slug: id, title: text });
				return `<h${depth} id="${id}">${label}</h${depth}>`;
			},
			listitem({ tokens }) {
				const html = this.parser.parse(tokens);
				const speaker = html.match(/^(?:<p>)?(Candidate|Interviewer): /);
				if (!speaker) return `<li>${html}</li>`;
				return `<li class="${speaker[1].toLowerCase()}"><b>${speaker[1]}</b><div>${html.replace(`${speaker[1]}: `, "")}</div></li>`;
			},
			image({ href, text }) {
				const { width, height } = imageSize(
					fs.readFileSync(path.join("public", href))
				);
				const scale = Math.min(1, MAX_IMAGE_HEIGHT / height);
				return `<img src="${href}" alt="${escapeHtml(text)}" width="${Math.round(width * scale)}" height="${Math.round(height * scale)}" loading="lazy">`;
			},
			link({ href, tokens }) {
				const label = this.parser.parseInline(tokens);
				if (href.startsWith("http"))
					return `<a href="${href}" target="_blank" rel="noreferrer">${label}</a>`;
				// index.html sets <base href="/">, so a bare "#id" would leave the page
				const url = href.startsWith("#") ? `/system-design/${slug}${href}` : href;
				return `<a href="${url}">${label}</a>`;
			},
			table(token) {
				const cell = ({ tokens }, tag) =>
					`<${tag}>${this.parser.parseInline(tokens)}</${tag}>`;
				const head = token.header.map((c) => cell(c, "th")).join("");
				const rows = token.rows
					.map((row) => `<tr>${row.map((c) => cell(c, "td")).join("")}</tr>`)
					.join("");
				return `<div class="table-scroll"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
			},
		},
	});
}

// Splits a chapter into its "## " sections; text before the first one is the intro.
function parseChapter(file) {
	const slug = path.basename(file, ".md");
	const { data, content } = matter(fs.readFileSync(file, "utf8"));
	const slugger = new GithubSlugger();
	const sections = [];
	let intro = "";
	let current = null;

	const markdown = createMarkdown(slug, slugger, (subheading) =>
		current?.subheadings.push(subheading)
	);
	for (const token of markdown.lexer(content)) {
		if (token.type === "heading" && token.depth === 2) {
			current = {
				slug: slugger.slug(token.text),
				title: token.text,
				subheadings: [],
				html: "",
			};
			sections.push(current);
			continue;
		}
		const html = markdown.parser([token]);
		if (current) current.html += html;
		else intro += html;
	}

	return {
		...data,
		slug,
		minutes: Math.ceil(content.split(/\s+/).length / 200),
		intro,
		sections,
	};
}

function readChapters() {
	return fs
		.readdirSync(CONTENT_DIR)
		.filter((name) => name.endsWith(".md"))
		.map((name) => parseChapter(path.join(CONTENT_DIR, name)))
		.sort((a, b) => a.number - b.number);
}

const withoutContent = (chapter) => ({
	...chapter,
	intro: undefined,
	sections: chapter.sections.map((section) => ({ ...section, html: undefined })),
});

const toText = (html) =>
	html
		.replace(/<[^>]+>/g, " ")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&amp;/g, "&")
		.replace(/\s+/g, " ")
		.trim();

// One searchable entry per heading, plus one for the intro.
const toTopics = ({ slug: chapter, intro, sections }) => [
	{ chapter, slug: "", title: "", text: toText(intro) },
	...sections.flatMap((section) => {
		const [text, ...rest] = section.html.split(/<h3 .*?<\/h3>/);
		return [
			{ chapter, slug: section.slug, title: section.title, text: toText(text) },
			...section.subheadings.map(({ slug, title }, i) => ({
				chapter,
				slug,
				title,
				text: toText(rest[i]),
			})),
		];
	}),
];

// The notes are a Pro feature, so static pages carry the outline and not the text.
function renderStaticPage(template, { url, title, description, body }) {
	const head = `<title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${SITE}${url}" />`;
	return template
		.replace(/<title>.*<\/title>/, head)
		.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

function writeStaticPages(outDir) {
	const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
	const chapters = readChapters();
	const write = (page) => {
		const dir = path.join(outDir, page.url);
		fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(
			path.join(dir, "index.html"),
			renderStaticPage(template, page)
		);
	};

	write({
		url: "/system-design",
		title: "System Design Notes | NextLeet",
		description: `${chapters.length} system design interview chapters, from scaling basics to designing a stock exchange.`,
		body: `<h1>System Design Notes</h1><ul>${chapters
			.map(
				(c) =>
					`<li><a href="/system-design/${c.slug}">${escapeHtml(c.title)}</a> ${escapeHtml(c.description)}</li>`
			)
			.join("")}</ul>`,
	});
	for (const chapter of chapters) {
		write({
			url: `/system-design/${chapter.slug}`,
			title: `${chapter.title} | NextLeet`,
			description: chapter.description,
			body: `<h1>${escapeHtml(chapter.title)}</h1><p>${escapeHtml(chapter.description)}</p><ul>${chapter.sections
				.map((s) => `<li>${escapeHtml(s.title)}</li>`)
				.join("")}</ul>`,
		});
	}
}

export default function systemDesignChapters() {
	let outDir;
	let isBuild;
	return {
		name: "system-design-chapters",
		configResolved(config) {
			outDir = path.resolve(config.root, config.build.outDir);
			isBuild = config.command === "build";
		},
		resolveId(id) {
			if (id === INDEX_MODULE || id === TOPICS_MODULE) return `\0${id}`;
		},
		load(id) {
			if (id === `\0${INDEX_MODULE}`)
				return `export default ${JSON.stringify(readChapters().map(withoutContent))}`;
			if (id === `\0${TOPICS_MODULE}`)
				return `export default ${JSON.stringify(readChapters().flatMap(toTopics))}`;
		},
		transform(code, id) {
			if (!isChapter(id)) return;
			const { intro, sections } = parseChapter(id);
			return {
				code: `export default ${JSON.stringify({ intro, sections })}`,
				map: null,
			};
		},
		handleHotUpdate({ file, server }) {
			if (!isChapter(file)) return;
			server.moduleGraph.invalidateAll();
			server.ws.send({ type: "full-reload" });
			return [];
		},
		closeBundle() {
			if (isBuild) writeStaticPages(outDir);
		},
	};
}
