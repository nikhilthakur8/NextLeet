import { useState } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";

const HIDDEN = { opacity: 0, y: 20, scale: 0.6 };
const LEAVING = { opacity: 0, scale: 0.9, transition: { duration: 0.1 } };
const VISIBLE = {
	opacity: 1,
	y: 0,
	scale: 1,
	transition: { type: "spring", stiffness: 260, damping: 15 },
};

export const AnimatedTooltip = ({ title, description, children }) => {
	const [open, setOpen] = useState(false);

	return (
		<TooltipPrimitive.Root
			open={open}
			onOpenChange={setOpen}
			disableHoverableContent
		>
			<TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
			<AnimatePresence>
				{open && (
					<TooltipPrimitive.Portal forceMount>
						<TooltipPrimitive.Content
							asChild
							forceMount
							side="top"
							sideOffset={4}
							collisionPadding={8}
						>
							<motion.div
								data-slot="animated-tooltip"
								initial={HIDDEN}
								animate={VISIBLE}
								exit={LEAVING}
								className="pointer-events-none relative z-50 flex flex-col items-center rounded-md border border-neutral-800 bg-black px-4 py-2 whitespace-nowrap shadow-xl"
							>
								<div className="absolute inset-x-4 -bottom-px h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent" />
								<div className="text-base font-bold text-white">{title}</div>
								<div className="text-xs text-neutral-300">{description}</div>
							</motion.div>
						</TooltipPrimitive.Content>
					</TooltipPrimitive.Portal>
				)}
			</AnimatePresence>
		</TooltipPrimitive.Root>
	);
};
