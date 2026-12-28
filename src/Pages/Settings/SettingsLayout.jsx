import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { SettingsNav } from "../../components/Settings/SettingsNav";

export default function SettingsLayout() {
	useEffect(() => {
		document.title = "Settings | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	return (
		<div className="mx-auto min-h-svh w-full max-w-6xl px-5 pt-28 pb-20 text-neutral-300">
			<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl md:leading-tight">
				Settings
			</h1>
			<div className="mt-6 grid grid-cols-1 gap-8 md:mt-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-12">
				<aside>
					<SettingsNav />
				</aside>
				<Outlet />
			</div>
		</div>
	);
}
