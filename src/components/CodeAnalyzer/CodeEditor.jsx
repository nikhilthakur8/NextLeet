import { useMemo } from "react";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import { EXAMPLE_CODE } from "./example";
import { getExtension } from "./languages";
import { markSlowestLine } from "./slowestLine";

const THEME = EditorView.theme({
	"&": { backgroundColor: "transparent !important", fontSize: "0.875rem" },
	"&.cm-focused": { outline: "none" },
	".cm-scroller": { lineHeight: "1.7" },
	".cm-content": { padding: "1rem 0" },
	".cm-gutters": {
		backgroundColor: "var(--color-neutral-950) !important",
		color: "var(--color-neutral-600)",
		border: "none",
		paddingLeft: "0.5rem",
	},
	".cm-activeLine:not(.cm-slowest-line), .cm-activeLineGutter": {
		backgroundColor: "transparent !important",
	},
	".cm-placeholder": { color: "var(--color-neutral-500)" },
	".cm-slowest-line": {
		backgroundColor: "rgb(234 179 8 / 0.12) !important",
		boxShadow: "inset 2px 0 var(--color-yellow-500)",
	},
	".cm-cost": {
		marginLeft: "1rem",
		color: "var(--color-yellow-500)",
		fontWeight: "500",
	},
});
const LABEL = EditorView.contentAttributes.of({ "aria-label": "Your code" });
const SETUP = { foldGutter: false, autocompletion: false };

export const CodeEditor = ({
	value,
	onChange,
	onSubmit,
	language,
	slowestLine,
	cost,
}) => {
	const extensions = useMemo(
		() => [
			getExtension(language),
			THEME,
			LABEL,
			EditorView.lineWrapping,
			slowestLine ? markSlowestLine(slowestLine, cost) : [],
		],
		[language, slowestLine, cost]
	);

	const submitOnEnter = (event) => {
		if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
		event.preventDefault();
		event.stopPropagation();
		onSubmit();
	};

	const replaceExampleOnPaste = (event) => {
		if (value !== EXAMPLE_CODE) return;
		event.preventDefault();
		event.stopPropagation();
		onChange(event.clipboardData.getData("text/plain"));
	};

	return (
		<div
			onKeyDownCapture={submitOnEnter}
			onPasteCapture={replaceExampleOnPaste}
			className="absolute inset-0"
		>
			<CodeMirror
				value={value}
				onChange={onChange}
				theme="dark"
				height="100%"
				className="h-full"
				basicSetup={SETUP}
				extensions={extensions}
				placeholder="Paste your code in any language"
			/>
		</div>
	);
};
