import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { load } from "@cashfreepayments/cashfree-js";
import { toast } from "sonner";
import api from "../../api/api";

export const useCheckout = () => {
	const [loadingPlan, setLoadingPlan] = useState(null);
	const navigate = useNavigate();

	const buy = async (planId) => {
		setLoadingPlan(planId);
		try {
			const { data } = await api.get("/api/payments/cashfree/create-order", {
				params: { plan: planId },
			});
			const cashfree = await load({ mode: "production" });
			const result = await cashfree.checkout({
				paymentSessionId: data.data.paymentSessionId,
				redirectTarget: "_modal",
			});
			if (result.error) toast.error("Payment failed. Please try again.");
			navigate(`/payment-status?orderId=${data.data.orderId}`);
		} catch (error) {
			console.error("Error during payment:", error);
			toast.error("Couldn't start the payment. Please try again.");
		} finally {
			setLoadingPlan(null);
		}
	};

	return { buy, loadingPlan };
};
