import { Download, X } from "lucide-react";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
} from "@/components/ui/dialog";

const actionClass =
	"cursor-pointer rounded-md p-2 text-white transition-colors hover:bg-white/10";

export function ImageViewer({ image, caption, onClose }) {
	return (
		<Dialog open onOpenChange={onClose}>
			<DialogContent
				showCloseButton={false}
				aria-describedby={undefined}
				onOpenAutoFocus={(event) => event.preventDefault()}
				className="inset-0 z-[60] flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-[rgba(15,15,15,0.85)] p-0 sm:max-w-none"
			>
				<div className="flex h-14 shrink-0 items-center gap-2 px-6">
					<div className="min-w-0 flex-1">
						<DialogTitle className="truncate text-sm leading-normal text-neutral-50 first-letter:uppercase">
							{image.alt}
						</DialogTitle>
						<p className="truncate text-xs text-neutral-400">{caption}</p>
					</div>
					<a
						href={image.src}
						download
						aria-label="Download image"
						className={actionClass}
					>
						<Download className="size-5" />
					</a>
					<DialogClose aria-label="Close" className={actionClass}>
						<X className="size-5" />
					</DialogClose>
				</div>
				<div
					onClick={(event) => event.target === event.currentTarget && onClose()}
					className="flex min-h-0 flex-1 items-center justify-center px-6 pt-4 pb-12"
				>
					<img
						src={image.src}
						alt={image.alt}
						className="max-h-full max-w-full rounded bg-white object-contain"
					/>
				</div>
			</DialogContent>
		</Dialog>
	);
}
