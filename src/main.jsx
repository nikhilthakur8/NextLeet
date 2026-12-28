import { createRoot } from "react-dom/client";
import "./index.css";
import { Home } from "./components/Home/Home.jsx";

import {
	createBrowserRouter,
	createRoutesFromElements,
	Navigate,
	Route,
	RouterProvider,
	Routes,
} from "react-router-dom";
import { lazy } from "react";
// lazy loading components
const Sheet = lazy(() => import("./components/Sheet/Sheet.jsx"));
import { SearchSheet } from "./components/Sheet/SearchSheet.jsx";
import { PrivacyPolicy } from "./Pages/Policy.jsx";
import { POTD } from "./components/POTD/POTD.jsx";
import { Login } from "./Pages/Auth/Login.jsx";
import { Register } from "./Pages/Auth/Register.jsx";
import { ForgotPasswordPage } from "./Pages/ForgotPasswordPage.jsx";
import { AuthCallback } from "./Pages/Auth/AuthCallback.jsx";
import { AuthLayout } from "./Layouts/AuthLayout.jsx";
import { MainLayout } from "./Layouts/MainLayout.jsx";
import { ProtectedLayout } from "./Layouts/ProtectedLayout.jsx";
import { UserLayout } from "./Layouts/UserLayout.jsx";
import { Toaster } from "./components/ui/sonner.jsx";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { UserContextProvider } from "./context/UserContextProvider.jsx";
import { TermsOfService } from "./Pages/TermsOfService.jsx";
import { QuestionRedirect } from "./Pages/QuestionRedirect.jsx";
import { Analytics } from "@vercel/analytics/react";
import { Shortcuts } from "./Pages/Shortcuts.jsx";
import { NotFound } from "./Pages/NotFound.jsx";
import { Pricing } from "./Pages/Pricing/Pricing.jsx";
import { PaymentStatus } from "./Pages/PaymentStatus.jsx";

// heavy components
const Learn = lazy(() => import("./Pages/Learn/Learn.jsx"));
const SubjectPage = lazy(() => import("./Pages/Learn/SubjectPage.jsx"));
const ChapterPage = lazy(() => import("./Pages/Learn/ChapterPage.jsx"));
const FeatureRequest = lazy(() =>
	import("./Pages/FeatureRequest/FeatureRequest.jsx")
);
const CodeAnalyzer = lazy(() => import("./Pages/CodeAnalyzer.jsx"));
const Insights = lazy(() => import("./Pages/Insights/Insights.jsx"));
const QuestionInsights = lazy(() =>
	import("./Pages/Insights/QuestionInsights.jsx")
);
const LeetCodeSync = lazy(() => import("./Pages/Docs/LeetCodeSync.jsx"));
const SettingsLayout = lazy(() =>
	import("./Pages/Settings/SettingsLayout.jsx")
);
const ProgressPage = lazy(() => import("./Pages/Settings/ProgressPage.jsx"));
const AccountPage = lazy(() => import("./Pages/Settings/AccountPage.jsx"));
const PlanPage = lazy(() => import("./Pages/Settings/PlanPage.jsx"));
const LeetCodePage = lazy(() => import("./Pages/Settings/LeetCodePage.jsx"));
const Buddy = lazy(() => import("./Pages/Buddy/Buddy.jsx"));
const RegisterBuddy = lazy(() => import("./Pages/Buddy/RegisterBuddy.jsx"));

const router = createBrowserRouter(
	createRoutesFromElements(
		<>
			{/* Routes with main Layout */}
			<Route element={<MainLayout />}>
				<Route index element={<Home />} />
				<Route path="/search/sheet" element={<SearchSheet />} />
				<Route element={<UserLayout />}>
					<Route path="/settings" element={<SettingsLayout />}>
						<Route index element={<Navigate to="progress" replace />} />
						<Route path="progress" element={<ProgressPage />} />
						<Route path="account" element={<AccountPage />} />
						<Route path="plan" element={<PlanPage />} />
						<Route path="leetcode" element={<LeetCodePage />} />
					</Route>
					<Route
						path="/profile"
						element={<Navigate to="/settings" replace />}
					/>
					<Route path="/find-buddy" element={<Buddy />} />
					<Route path="/register-buddy" element={<RegisterBuddy />} />
				</Route>
				<Route path="/learn" element={<Learn />} />
				<Route path="/learn/:subjectSlug" element={<SubjectPage />} />
				<Route element={<ProtectedLayout />}>
					<Route path="/analyze" element={<CodeAnalyzer />} />
					<Route path="/sheet/:companyName" element={<Sheet />} />
					<Route path="/insights" element={<Insights />} />
					<Route
						path="/search/company-tags"
						element={<Navigate to="/insights" replace />}
					/>
					<Route
						path="/learn/:subjectSlug/:slug"
						element={<ChapterPage />}
					/>
					<Route
						path="/problems/:titleSlug/*"
						element={<QuestionInsights />}
					/>
				</Route>
				<Route path="/shortcuts" element={<Shortcuts />} />
				<Route path="/docs/leetcode-sync" element={<LeetCodeSync />} />
				<Route
					path="/hacks"
					element={<Navigate to="/shortcuts" replace />}
				/>
				<Route path="/feature-requests" element={<FeatureRequest />} />
				<Route
					path="/coming-soon"
					element={<Navigate to={"/feature-requests"} />}
				/>
				<Route path="/pricing" element={<Pricing />} />
				<Route
					path="/upgrade"
					element={<Navigate to="/pricing" replace />}
				/>
				<Route path="/payment-status" element={<PaymentStatus />} />
				<Route path="/privacy-policy" element={<PrivacyPolicy />} />
				<Route path="/terms" element={<TermsOfService />} />
			</Route>
			{/* Routes with Auth Layout */}
			<Route element={<AuthLayout />}>
				<Route path="/signup" element={<Register />} />
				<Route path="/login" element={<Login />} />
				<Route path="/register" element={<Register />} />
				<Route
					path="/forgot-password"
					element={<ForgotPasswordPage />}
				/>
				<Route path="/potd" element={<POTD />} />
				<Route
					path="/auth/:provider/callback"
					element={<AuthCallback />}
				/>
				<Route path="/:id" element={<QuestionRedirect />} />
				<Route path="*" element={<NotFound />} />
			</Route>
		</>
	)
);
createRoot(document.getElementById("root")).render(
	<>
		<UserContextProvider>
			<RouterProvider router={router} />
			<Toaster richColors position="bottom-right" theme="dark" />
			<Analytics />
			<SpeedInsights />
		</UserContextProvider>
	</>
);
