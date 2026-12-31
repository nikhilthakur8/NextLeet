import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { getLeetCodeProfile, saveMyBuddyProfile } from "../../api/buddies";
import { cn } from "../../service/utils";
import { Button } from "../ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { Input } from "../ui/text-input";
import { Textarea } from "../ui/textarea";
import { BuddyCard } from "./BuddyCard";
import { CompanyPicker } from "./CompanyPicker";
import { Field } from "./Field";
import { LANGUAGES } from "./languages";
import { useCompanies } from "./useCompanies";
import { isContactLink, isLink, toLink, toUsername } from "./links";

const MAX_COMPANIES = 5;
const INTRO_MIN = 20;
const INTRO_MAX = 200;
const BAD_CONTACT =
	"Use a Telegram, Discord, X, LinkedIn or Instagram profile link, like t.me/yourname.";
const NOT_FOUND = "Couldn't find that username on LeetCode.";
const HAS_SPACES = "A LeetCode username can't have spaces.";
const EMPTY_STATS = { easySolved: 0, mediumSolved: 0, hardSolved: 0 };
const SOCIALS = [
	{ key: "github", label: "GitHub", placeholder: "github.com/you" },
	{ key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/you" },
	{ key: "twitter", label: "X", placeholder: "x.com/you" },
	{ key: "portfolio", label: "Website", placeholder: "yoursite.com" },
];
const INPUT_STYLE =
	"rounded-lg border-neutral-800 bg-neutral-950 text-base text-neutral-100 placeholder:text-neutral-600 focus-visible:border-neutral-500 focus-visible:ring-0 md:text-sm dark:bg-neutral-950";

const getDefaults = (profile, company) => ({
	username: profile?.leetcodeData?.profile?.username || "",
	companies: [
		...new Set([...(profile?.companies || []), ...(company ? [company] : [])]),
	].slice(0, MAX_COMPANIES),
	preferredLanguage: profile?.preferredLanguage || "",
	description: profile?.description || "",
	contactLink: profile?.contactLink || "",
	socialLinks: Object.fromEntries(
		SOCIALS.map(({ key }) => [key, profile?.socialLinks?.[key] || ""])
	),
});

export const BuddyForm = ({ profile }) => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { companies, failed, findCompany } = useCompanies();
	const [leetcode, setLeetcode] = useState(profile?.leetcodeData || null);
	const [finding, setFinding] = useState(false);
	const {
		register,
		control,
		handleSubmit,
		watch,
		getValues,
		setError,
		clearErrors,
		formState: { errors, isSubmitting },
	} = useForm({ defaultValues: getDefaults(profile, searchParams.get("company")) });
	const values = watch();

	const findLeetCode = async () => {
		const username = toUsername(getValues("username"));
		if (!username) {
			setError("username", { message: "Enter your LeetCode username." });
			return null;
		}
		if (/\s/.test(username)) {
			setError("username", { message: HAS_SPACES }, { shouldFocus: true });
			return null;
		}
		setFinding(true);
		try {
			const found = await getLeetCodeProfile(username);
			setLeetcode(found);
			clearErrors("username");
			return found;
		} catch {
			setError("username", { message: NOT_FOUND }, { shouldFocus: true });
			return null;
		} finally {
			setFinding(false);
		}
	};

	const save = async ({ username, contactLink, socialLinks, ...rest }) => {
		const isSame = leetcode?.profile.username === toUsername(username);
		const leetcodeData = isSame ? leetcode : await findLeetCode();
		if (!leetcodeData) return;
		try {
			await saveMyBuddyProfile({
				...rest,
				leetcodeData,
				contactLink: toLink(contactLink),
				socialLinks: Object.fromEntries(
					SOCIALS.map(({ key }) => [key, toLink(socialLinks[key])])
				),
			});
			toast.success("Your profile is saved.");
			navigate("/find-buddy");
		} catch {
			toast.error("Couldn't save your profile. Please try again.");
		}
	};

	const preview = {
		_id: "preview",
		companies: values.companies,
		description: values.description || "Your intro shows here.",
		preferredLanguage: values.preferredLanguage || "Language",
		leetcodeData: leetcode || {
			profile: { username: toUsername(values.username) || "username", realName: "Your name" },
			stats: EMPTY_STATS,
		},
	};

	const fieldProps = (id, error) => ({
		id,
		"aria-invalid": Boolean(error),
		"aria-describedby": `${id}-note`,
	});

	return (
		<div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
			<form onSubmit={handleSubmit(save)} noValidate className="space-y-7">
				<Field
					id="username"
					label="LeetCode username"
					hint="We show your photo, name and solved count from LeetCode."
					error={errors.username?.message}
				>
					<div className="flex gap-2">
						<Input
							{...register("username", {
								required: "Enter your LeetCode username.",
							})}
							{...fieldProps("username", errors.username)}
							placeholder="username"
							autoComplete="off"
							autoCapitalize="none"
							spellCheck={false}
							className={cn("h-10", INPUT_STYLE)}
						/>
						<Button
							type="button"
							onClick={findLeetCode}
							disabled={finding}
							className="h-10 cursor-pointer rounded-lg bg-neutral-800 px-4 text-neutral-100 hover:bg-neutral-700"
						>
							{leetcode ? "Refresh" : "Find me"}
						</Button>
					</div>
				</Field>

				<Field
					id="companies"
					label="Which companies are you preparing for?"
					hint={`Pick up to ${MAX_COMPANIES}.`}
					error={errors.companies?.message}
				>
					<Controller
						name="companies"
						control={control}
						rules={{
							validate: (slugs) => slugs.length > 0 || "Pick at least one company.",
						}}
						render={({ field }) => (
							<CompanyPicker
								ref={field.ref}
								value={field.value}
								onChange={field.onChange}
								max={MAX_COMPANIES}
								companies={companies}
								failed={failed}
								findCompany={findCompany}
								{...fieldProps("companies", errors.companies)}
							/>
						)}
					/>
				</Field>

				<Field
					id="preferredLanguage"
					label="Language you code in"
					error={errors.preferredLanguage?.message}
				>
					<Controller
						name="preferredLanguage"
						control={control}
						rules={{ required: "Pick a language." }}
						render={({ field }) => (
							<Select value={field.value} onValueChange={field.onChange}>
								<SelectTrigger
									ref={field.ref}
									{...fieldProps("preferredLanguage", errors.preferredLanguage)}
									className="w-full cursor-pointer rounded-lg border-neutral-800 bg-neutral-950 text-base text-neutral-100 hover:bg-neutral-900 focus-visible:border-neutral-500 focus-visible:ring-0 data-[placeholder]:text-neutral-600 data-[size=default]:h-10 md:text-sm dark:bg-neutral-950 dark:hover:bg-neutral-900"
								>
									<SelectValue placeholder="Pick a language" />
								</SelectTrigger>
								<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
									{LANGUAGES.map(({ value, label }) => (
										<SelectItem
											key={value}
											value={value}
											className="cursor-pointer focus:bg-neutral-800 focus:text-neutral-100"
										>
											{label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					/>
				</Field>

				<Field
					id="description"
					label="About you"
					hint={`${values.description.length}/${INTRO_MAX}`}
					error={errors.description?.message}
				>
					<Textarea
						{...register("description", {
							validate: (text) =>
								text.trim().length >= INTRO_MIN ||
								`Write at least ${INTRO_MIN} characters.`,
						})}
						{...fieldProps("description", errors.description)}
						maxLength={INTRO_MAX}
						placeholder="What are you preparing for, and when do you practise?"
						className={cn("min-h-28 resize-none", INPUT_STYLE)}
					/>
				</Field>

				<Field
					id="contactLink"
					label="Contact link"
					hint="Telegram, Discord, X, LinkedIn or Instagram. It opens when someone presses Connect."
					error={errors.contactLink?.message}
				>
					<Input
						{...register("contactLink", {
							validate: (text) => isContactLink(text) || BAD_CONTACT,
						})}
						{...fieldProps("contactLink", errors.contactLink)}
						inputMode="url"
						autoCapitalize="none"
						placeholder="t.me/yourname"
						className={cn("h-10", INPUT_STYLE)}
					/>
				</Field>

				<fieldset>
					<legend className="text-sm font-medium text-neutral-100">
						Your links <span className="text-neutral-500">(optional)</span>
					</legend>
					<div className="mt-3 grid gap-3 sm:grid-cols-2">
						{SOCIALS.map(({ key, label, placeholder }) => {
							const error = errors.socialLinks?.[key]?.message;
							return (
								<div key={key}>
									<Input
										{...register(`socialLinks.${key}`, {
											validate: (text) =>
												!text.trim() || isLink(text) || "Enter a full link.",
										})}
										aria-label={label}
										aria-invalid={Boolean(error)}
										inputMode="url"
										autoCapitalize="none"
										placeholder={placeholder}
										className={cn("h-10", INPUT_STYLE)}
									/>
									{error && <p className="mt-2 text-sm text-red-400">{error}</p>}
								</div>
							);
						})}
					</div>
				</fieldset>

				<Button
					type="submit"
					disabled={isSubmitting}
					className="h-11 w-full cursor-pointer rounded-lg bg-yellow-400 px-8 text-black hover:bg-yellow-300 sm:w-auto"
				>
					{isSubmitting ? "Saving..." : "Save profile"}
				</Button>
			</form>

			<aside className="max-lg:hidden">
				<div className="sticky top-28">
					<h2 className="mb-3 text-sm text-neutral-400">Your card</h2>
					<div inert>
						<BuddyCard buddy={preview} findCompany={findCompany} />
					</div>
				</div>
			</aside>
		</div>
	);
};
