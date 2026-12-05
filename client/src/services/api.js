const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export const getProducts = () => apiRequest("/products");

export const getProductById = (id) => apiRequest(`/products/${id}`);

export const createProduct = (product, token) =>
  apiRequest("/products", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(product),
  });

export const loginUser = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const getMyProducts = (token) =>
  apiRequest("/products/my-listings", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const updateProduct = (id, product, token) =>
  apiRequest(`/products/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(product),
  });

export const deleteProduct = (id, token) =>
  apiRequest(`/products/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const createTransaction = (transactionData, token) =>
  apiRequest("/transactions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(transactionData),
  });

export const getMyTransactions = (token) =>
  apiRequest("/transactions/my-transactions", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const updateTransactionStatus = (id, status, token) =>
  apiRequest(`/transactions/${id}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

export const getMyProfile = (token) =>
  apiRequest("/auth/profile", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const updateMyProfile = (profileData, token) =>
  apiRequest("/auth/profile", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

export const changePassword = (passwordData, token) =>
  apiRequest("/auth/change-password", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(passwordData),
  });

export const getMyNotifications = (token) =>
  apiRequest("/notifications", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const markNotificationAsRead = (id, token) =>
  apiRequest(`/notifications/${id}/read`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });

export const markAllNotificationsAsRead = (token) =>
  apiRequest("/notifications/read-all", {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });

export const deleteNotification = (id, token) =>
  apiRequest(`/notifications/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

export const getMyReviews = (token) =>
  apiRequest("/reviews/my-reviews", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const getMyGivenReviews = (token) =>
  apiRequest("/reviews/given-reviews", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const getProductReviews = (productId) =>
  apiRequest(`/reviews/product/${productId}`);

export const getSellerRating = (sellerId) =>
  apiRequest(`/reviews/seller/${sellerId}`);

export const createReview = (reviewData, token) =>
  apiRequest("/reviews", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reviewData),
  });
