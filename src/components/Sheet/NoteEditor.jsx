import { useState } from "react";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button } from "../ui/button";
import { NoteToolbar } from "./NoteToolbar";

const EXTENSIONS = [
	StarterKit.configure({
		codeBlock: { enableTabIndentation: true },
		link: { defaultProtocol: "https" },
	}),
	Placeholder.configure({
		placeholder: "Your approach, mistakes, things to remember",
	}),
];

export const NoteEditor = ({ note, onSave, onCancel }) => {
	const [saving, setSaving] = useState(false);
	const editor = useEditor({
		extensions: EXTENSIONS,
		content: note,
		autofocus: "end",
		editorProps: {
			attributes: {
				class: "note-editor",
				role: "textbox",
				"aria-multiline": "true",
				"aria-label": "Your note",
			},
		},
	});

	const save = async () => {
		setSaving(true);
		await onSave(editor.isEmpty ? null : editor.getJSON());
		setSaving(false);
	};

	return (
		<>
			<div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
				<NoteToolbar editor={editor} />
				<EditorContent
					editor={editor}
					className="flex min-h-0 flex-1 flex-col overflow-y-auto"
				/>
			</div>
			<div className="flex justify-end gap-3">
				<Button
					variant="ghost"
					onClick={onCancel}
					className="h-10 cursor-pointer rounded-lg px-5 text-neutral-300"
				>
					Cancel
				</Button>
				<Button
					onClick={save}
					disabled={saving}
					className="h-10 cursor-pointer rounded-lg bg-neutral-100 px-6 text-black hover:bg-neutral-300"
				>
					{saving ? "Saving" : "Save"}
				</Button>
			</div>
		</>
	);
};
