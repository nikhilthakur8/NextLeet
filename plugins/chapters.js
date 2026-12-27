import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { Marked } from "marked";
import { createHighlighter } from "shiki";
import { SUBJECTS, getFolder } from "../src/content/subjects.js";

const CONTENT_DIR = path.resolve("src/content");
const CHAPTERS_MODULE = "virtual:chapters";
const TOPICS_MODULE = "virtual:topics"; // the full text, one module per folder
const SITE = "https://nextleet.com";
// The images are in the "nextleet" R2 bucket. A new one also needs its size here,
// so that the page does not jump while it loads.
const IMAGE_HOST = "https://img.nextleet.com/";
const IMAGE_SIZES = JSON.parse(
	fs.readFileSync(path.join(CONTENT_DIR, "imageSizes.json"), "utf8")
);
const MAX_IMAGE_HEIGHT = 580; // px, keeps tall diagrams on one screen

// Code is coloured at build time, so the browser downloads no highlighter.
const CODE_THEME = "github-dark-default";
const CODE_LANGUAGES = {
	cpp: "C++",
	java: "Java",
	python: "Python",
	csharp: "C#",
	go: "Go",
	rust: "Rust",
	json: "JSON",
	sql: "SQL",
};
const highlighter = await createHighlighter({
	themes: [CODE_THEME],
	langs: Object.keys(CODE_LANGUAGES),
});

const getFolders = (subject) =>
	subject.languages?.map(({ slug }) => getFolder(subject, slug)) || [
		getFolder(subject),
	];
const isChapter = (file) => file.startsWith(CONTENT_DIR) && file.endsWith(".md");
// Without this, "Step 4 - Wrap up" gets the slug "step-4---wrap-up".
const toSlugText = (title) => title.replaceAll(" - ", " ");
const escapeHtml = (text) =>
	text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function createMarkdown(url, slugger, onSubheading) {
	return new Marked({
		renderer: {
			heading({ tokens, depth, text }) {
				const id = slugger.slug(toSlugText(text));
				const label = this.parser.parseInline(tokens);
				if (depth === 3) onSubheading({ slug: id, title: text });
				return `<h${depth} id="${id}">${label}</h${depth}>`;
			},
			code({ text, lang }) {
				const language = CODE_LANGUAGES[lang];
				if (!language) return `<pre><code>${escapeHtml(text)}</code></pre>`;
				const html = highlighter.codeToHtml(text, {
					lang,
					theme: CODE_THEME,
					colorReplacements: { "#0d1117": "#0f0f0f" },
				});
				return `<div class="code-block"><div class="code-bar" data-language="${language}"><button type="button" class="copy-code" aria-label="Copy code"></button></div>${html}</div>`;
			},
			listitem({ tokens }) {
				const html = this.parser.parse(tokens);
				const speaker = html.match(/^(?:<p>)?(Candidate|Interviewer): /);
				if (!speaker) return `<li>${html}</li>`;
				return `<li class="${speaker[1].toLowerCase()}"><b>${speaker[1]}</b><div>${html.replace(`${speaker[1]}: `, "")}</div></li>`;
			},
			image({ href, text }) {
				const [width, height] = IMAGE_SIZES[href.replace(IMAGE_HOST, "")];
				const scale = Math.min(1, MAX_IMAGE_HEIGHT / height);
				return `<img src="${href}" alt="${escapeHtml(text)}" width="${Math.round(width * scale)}" height="${Math.round(height * scale)}" loading="lazy">`;
			},
			link({ href, tokens }) {
				const label = this.parser.parseInline(tokens);
				if (href.startsWith("http"))
					return `<a href="${href}" target="_blank" rel="noreferrer">${label}</a>`;
				// index.html sets <base href="/">, so a bare "#id" would leave the page
				return `<a href="${href.startsWith("#") ? url + href : href}">${label}</a>`;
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
	const [subject] = path.relative(CONTENT_DIR, file).split(path.sep);
	const { data, content } = matter(fs.readFileSync(file, "utf8"));
	const slugger = new GithubSlugger();
	const sections = [];
	let intro = "";
	let current = null;

	const markdown = createMarkdown(
		`/learn/${subject}/${slug}`,
		slugger,
		(subheading) => current?.subheadings.push(subheading)
	);
	for (const token of markdown.lexer(content)) {
		if (token.type === "heading" && token.depth === 2) {
			current = {
				slug: slugger.slug(toSlugText(token.text)),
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

function readChapters(folder) {
	const dir = path.join(CONTENT_DIR, folder);
	return fs
		.readdirSync(dir)
		.filter((name) => name.endsWith(".md"))
		.map((name) => parseChapter(path.join(dir, name)))
		.sort((a, b) => a.number - b.number);
}

const withoutContent = (chapter) => ({
	...chapter,
	intro: undefined,
	sections: undefined,
});

const toText = (html) =>
	html
		.replace(/<\/?span[^>]*>/g, "") // code colours split words into spans
		.replace(/<[^>]+>/g, " ")
		.replace(/&lt;|&#x3C;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&amp;|&#x26;/g, "&")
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
	const write = (page) => {
		const dir = path.join(outDir, page.url);
		fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(
			path.join(dir, "index.html"),
			renderStaticPage(template, page)
		);
	};

	for (const subject of SUBJECTS) {
		const url = `/learn/${subject.slug}`;
		const chapters = readChapters(getFolders(subject)[0]);
		write({
			url,
			title: `${subject.title} Notes | NextLeet`,
			description: subject.description,
			body: `<h1>${escapeHtml(subject.title)} Notes</h1><ul>${chapters
				.map(
					(c) =>
						`<li><a href="${url}/${c.slug}">${escapeHtml(c.title)}</a> ${escapeHtml(c.description)}</li>`
				)
				.join("")}</ul>`,
		});
		for (const chapter of chapters) {
			write({
				url: `${url}/${chapter.slug}`,
				title: `${chapter.title} | NextLeet`,
				description: chapter.description,
				body: `<h1>${escapeHtml(chapter.title)}</h1><p>${escapeHtml(chapter.description)}</p><ul>${chapter.sections
					.map((s) => `<li>${escapeHtml(s.title)}</li>`)
					.join("")}</ul>`,
			});
		}
	}
}

export default function chapters() {
	let outDir;
	let isBuild;
	return {
		name: "chapters",
		configResolved(config) {
			outDir = path.resolve(config.root, config.build.outDir);
			isBuild = config.command === "build";
		},
		resolveId(id) {
			if (id === CHAPTERS_MODULE || id.startsWith(TOPICS_MODULE)) return `\0${id}`;
		},
		load(id) {
			if (id === `\0${CHAPTERS_MODULE}`) {
				const chapters = SUBJECTS.map((subject) => [
					subject.slug,
					readChapters(getFolders(subject)[0]).map(withoutContent),
				]);
				return `export default ${JSON.stringify(Object.fromEntries(chapters))}`;
			}
			if (id === `\0${TOPICS_MODULE}`) {
				const loaders = SUBJECTS.flatMap(getFolders).map(
					(folder) => `"${folder}": () => import("${TOPICS_MODULE}/${folder}")`
				);
				return `export default { ${loaders.join(", ")} }`;
			}
			if (id.startsWith(`\0${TOPICS_MODULE}/`)) {
				const folder = id.slice(TOPICS_MODULE.length + 2);
				return `export default ${JSON.stringify(readChapters(folder).flatMap(toTopics))}`;
			}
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
