/** @jest-environment jsdom */
import { act, fireEvent, render } from "@testing-library/react";
import SavedDocTab from "./index";

const mockDriver = {
  getDocs: jest.fn(),
  addChangeListener: jest.fn(),
  removeChangeListener: jest.fn(),
};

jest.mock("../../../../context/driver-provider", () => ({
  useStudioContext: () => ({ docDriver: mockDriver }),
}));
jest.mock("../../../../core/command", () => ({}));
jest.mock("../../context-menu-handler", () => ({
  ContextMenuList: () => null,
}));
jest.mock("./create-namespace-button", () => ({}));
jest.mock("./remove-doc-dialog", () => ({}));
jest.mock("./remove-namespace-dialog", () => ({}));
jest.mock("./rename-namespace-dialog", () => ({}));

jest.mock("lucide-react", () => ({
  LucideChevronDown: () => <svg aria-label="Collapse" />,
  LucideChevronRight: () => <svg aria-label="Expand" />,
}));

it("opens the first folders and preserves manual collapse on refresh", async () => {
  const folders = [
    {
      namespace: { id: "sales", name: "Sales" },
      docs: [{ id: "a", name: "Orders" }],
    },
    {
      namespace: { id: "reports", name: "Reports" },
      docs: [{ id: "b", name: "Summary" }],
    },
  ];
  mockDriver.getDocs.mockResolvedValueOnce([]).mockResolvedValue(folders);
  const { getAllByLabelText, findByText, queryByText } = render(
    <SavedDocTab />
  );
  const refresh = mockDriver.addChangeListener.mock.calls[0][0];
  await act(async () => refresh());
  await findByText("Orders");
  await findByText("Summary");
  fireEvent.click(getAllByLabelText("Collapse")[0]);
  expect(queryByText("Orders")).toBeNull();
  await act(async () => refresh());
  expect(queryByText("Orders")).toBeNull();
  expect(queryByText("Summary")).not.toBeNull();
});
