import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import GeneralContextProvider from "./context/GeneralContext";

jest.mock("./utils/api", () => ({
  __esModule: true,
  default: {
    get: async () => ({ data: [] }),
    post: async () => ({ data: {} }),
    put: async () => ({ data: {} }),
    delete: async () => ({ data: {} }),
  },
  API_BASE_URL: "http://localhost:6001",
  FALLBACK_PRODUCT_IMG: "fallback",
  handleImageError: jest.fn(),
  getDiscountedPrice: (price, discount) =>
    Math.round(Number(price) - (Number(price) * Number(discount)) / 100),
  formatCurrency: (amount) => `₹${amount}`,
}));

test("renders the ShopEZ storefront", async () => {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <GeneralContextProvider>
          <App />
        </GeneralContextProvider>
      </MemoryRouter>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  const brandLabels = await screen.findAllByText("ShopEZ");
  expect(brandLabels.length).toBeGreaterThan(0);
  expect(await screen.findByText("Showing 0 products")).toBeInTheDocument();
});
