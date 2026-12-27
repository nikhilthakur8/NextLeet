import { useState } from "react";
import { useEditorState } from "@tiptap/react";
import {
	Bold,
	Code,
	Heading2,
	Italic,
	Link,
	List,
	ListOrdered,
	Redo2,
	SquareCode,
	Undo2,
} from "lucide-react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Input } from "../ui/text-input";
import { Toggle } from "../ui/toggle";

const FORMATS = [
	{ name: "bold", label: "Bold", icon: Bold, run: (chain) => chain.toggleBold() },
	{
		name: "italic",
		label: "Italic",
		icon: Italic,
		run: (chain) => chain.toggleItalic(),
	},
	{
		name: "heading",
		label: "Heading",
		icon: Heading2,
		run: (chain) => chain.toggleHeading({ level: 2 }),
	},
	{
		name: "bulletList",
		label: "Bullet list",
		icon: List,
		run: (chain) => chain.toggleBulletList(),
	},
	{
		name: "orderedList",
		label: "Numbered list",
		icon: ListOrdered,
		run: (chain) => chain.toggleOrderedList(),
	},
	{
		name: "code",
		label: "Inline code",
		icon: Code,
		run: (chain) => chain.toggleCode(),
	},
	{
		name: "codeBlock",
		label: "Code block",
		icon: SquareCode,
		run: (chain) => chain.toggleCodeBlock(),
	},
];
const HISTORY = [
	{ name: "undo", label: "Undo", icon: Undo2 },
	{ name: "redo", label: "Redo", icon: Redo2 },
];
const ITEM_STYLE =
	"size-8 min-w-8 cursor-pointer p-0 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 data-[state=on]:bg-neutral-800 data-[state=on]:text-yellow-500 dark:hover:bg-neutral-800";

const keepEditorFocus = (event) => event.preventDefault();

const withProtocol = (url) =>
	/^(https?:\/\/|mailto:)/i.test(url) ? url : `https://${url}`;

const LinkButton = ({ editor, isActive }) => {
	const [open, setOpen] = useState(false);
	const [url, setUrl] = useState("");

	const changeOpen = (value) => {
		if (value) setUrl(editor.getAttributes("link").href || "");
		setOpen(value);
	};

	const saveLink = (event) => {
		event.preventDefault();
		event.stopPropagation();
		const text = url.trim();
		const chain = editor.chain().focus().extendMarkRange("link");
		if (!text) chain.unsetLink().run();
		else if (editor.state.selection.empty && !isActive)
			chain
				.insertContent({
					type: "text",
					text,
					marks: [{ type: "link", attrs: { href: withProtocol(text) } }],
				})
				.run();
		else chain.setLink({ href: withProtocol(text) }).run();
		setOpen(false);
	};

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					aria-label="Link"
					title="Link"
					data-active={isActive}
					className={`${ITEM_STYLE} data-[active=true]:bg-neutral-800 data-[active=true]:text-yellow-500`}
				>
					<Link className="size-4" />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				onCloseAutoFocus={(event) => event.preventDefault()}
				className="border-neutral-800 bg-neutral-900 p-2"
			>
				<form onSubmit={saveLink} className="flex gap-2">
					<Input
						value={url}
						onChange={(event) => setUrl(event.target.value)}
						placeholder="Paste a link"
						aria-label="Link address"
						className="h-9 border-neutral-700 text-neutral-100"
					/>
					<Button
						type="submit"
						className="h-9 cursor-pointer bg-neutral-100 text-black hover:bg-neutral-300"
					>
						{isActive && !url.trim() ? "Remove" : "Add"}
					</Button>
				</form>
			</PopoverContent>
		</Popover>
	);
};

export const NoteToolbar = ({ editor }) => {
	const state = useEditorState({
		editor,
		selector: ({ editor }) => ({
			active: FORMATS.filter(({ name }) => editor.isActive(name)).map(
				({ name }) => name
			),
			link: editor.isActive("link"),
			undo: editor.can().undo(),
			redo: editor.can().redo(),
		}),
	});

	return (
		<div
			role="toolbar"
			aria-label="Formatting"
			className="flex flex-wrap gap-1 border-b border-neutral-800 p-2"
		>
			{FORMATS.map(({ name, label, icon: Icon, run }) => (
				<Toggle
					key={name}
					pressed={state.active.includes(name)}
					onMouseDown={keepEditorFocus}
					onPressedChange={() => run(editor.chain().focus()).run()}
					aria-label={label}
					title={label}
					className={ITEM_STYLE}
				>
					<Icon />
				</Toggle>
			))}
			<LinkButton editor={editor} isActive={state.link} />
			{HISTORY.map(({ name, label, icon: Icon }) => (
				<Button
					key={name}
					variant="ghost"
					size="icon"
					onMouseDown={keepEditorFocus}
					onClick={() => editor.chain().focus()[name]().run()}
					disabled={!state[name]}
					aria-label={label}
					title={label}
					className={ITEM_STYLE}
				>
					<Icon className="size-4" />
				</Button>
			))}
		</div>
	);
};
