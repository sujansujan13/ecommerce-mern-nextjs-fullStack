const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  priceSnapshot: number;
}

export interface OrderPricing {
  subTotal: number;
  shippingFee: number;
  discountAmount: number;
  grandTotal: number;
  currency: string;
}

export interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddressDetail;
  pricing: OrderPricing;
  paymentDetails: {
    gateway: string;
    transactionId: string | null;
    status: "pending" | "completed" | "failed" | "refunded";
    paidAt: Date | null;
  };
  trackingId: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

export interface ShippingAddressDetail {
  fullName: string;
  phoneNumber: string;
  district: string;
  municipality: string;
  streetAddress: string;
  postalCode?: string; // Optional for future use
}

export interface CheckoutPayload {
  shippingAddress: ShippingAddressDetail;
  paymentGateway: "cod" | "khalti" | "esewa";
  transactionId?: string; // Required for digital payments
}

export interface OrderHistoryResponse {
  success: boolean;
  count: number;
  orders: any[]; // You can replace 'any' with a strict Order document interface if needed
  message?: string; // Add optional message field
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  orderId: string;
  trackingId: string;
  paymentGateway: string;
  totalAmount: number;
}

const getAuthHeaders = () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

export const createOrder = async (
  payload: CheckoutPayload,
): Promise<CreateOrderResponse> => {
  // Validate payload before sending
  if (!payload.shippingAddress) {
    throw new Error("Shipping address is required");
  }

  if (!payload.paymentGateway) {
    throw new Error("Payment gateway is required");
  }

  // For digital payments, transactionId is required
  if (payload.paymentGateway !== "cod" && !payload.transactionId) {
    throw new Error(`Transaction ID is required for ${payload.paymentGateway}`);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

    const res = await fetch(`${API_BASE_URL}/api/order/create`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const data = await res.json();

    if (!res.ok) {
      // Handle specific error cases
      if (res.status === 401) {
        throw new Error("Your session has expired. Please login again.");
      }
      if (res.status === 400) {
        throw new Error(data.message || "Invalid order data");
      }
      if (res.status === 409) {
        throw new Error("Some items in your cart are out of stock");
      }
      throw new Error(
        data.message || `Checkout failed with status: ${res.status}`,
      );
    }
    return data;
  } catch (error: any) {
    // Handle abort errors
    if (error.name === "AbortError") {
      throw new Error("Order request timed out. Please try again.");
    }

    console.log("Error Occured while creating order", error);
    throw new Error(
      error.message || "An unexpected error occurred during checkout.",
    );
  }
};

export const getMyOrders = async (): Promise<OrderHistoryResponse> => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/order/my-orders`, {
      method: "GET",
      // #why...
      headers: { ...getAuthHeaders(), "Cache-Control": "no-cache" }, // Prevent caching
    });
    const data: OrderHistoryResponse = await res.json();
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error("Your session has expired. Please login again.");
      }
      throw new Error(
        data.message || `Error while fetching orders ${res.status}`,
      );
    }
    return data;
  } catch (error: any) {
    console.error("API Error [getMyOrders]:", error);
    throw new Error(error.message || "Failed to load order history.");
  }
};
