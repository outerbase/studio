/** @jest-environment jsdom */
import { fireEvent, render } from "@testing-library/react";
import SchemaList from "./schema-sidebar-list";

jest.mock("../../context/driver-provider", () => ({
  useStudioContext: () => ({
    databaseDriver: { getFlags: () => ({ optionalSchema: false }) },
  }),
}));

jest.mock("../../context/schema-provider", () => ({
  useSchema: () => ({
    schema: {
      sales: [{ type: "table", name: "orders", schemaName: "sales" }],
      archive: [{ type: "view", name: "orders_2025", schemaName: "archive" }],
      staff: [{ type: "table", name: "employees", schemaName: "staff" }],
    },
  }),
}));

jest.mock("../../core/command", () => ({}));
jest.mock("../../extensions/trigger-editor", () => ({}));
jest.mock("../../lib/export-helper", () => ({}));
jest.mock("./schema-editor/schema-create", () => ({}));
jest.mock("./context-menu-handler", () => ({ ContextMenuList: () => null }));
jest.mock("lucide-react", () => ({
  LucideChevronRight: () => <svg />,
  LucideChevronDown: () => <svg />,
}));

const rowSelector = ".cursor-pointer";
const chevronSelector = "svg";

it("expands matching schemas at three characters and restores manual choices", () => {
  const { container, getByText, rerender } = render(<SchemaList search="" />);
  const toggle = (schema: string) => {
    const row = getByText(schema).closest(rowSelector);
    const chevron = row?.querySelector(chevronSelector);
    if (!chevron) throw new Error("Missing schema toggle");
    fireEvent.click(chevron);
  };
  toggle("sales");
  expect(container.textContent).toContain("orders");
  rerender(<SchemaList search="or" />);
  expect(container.textContent).not.toContain("orders_2025");
  rerender(<SchemaList search="ORD" />);
  expect(container.textContent).toContain("orders_2025");
  expect(container.textContent).not.toContain("employees");
  toggle("archive");
  expect(container.textContent).not.toContain("orders_2025");
  rerender(<SchemaList search="orde" />);
  expect(container.textContent).toContain("orders_2025");
  rerender(<SchemaList search="" />);
  expect(container.textContent).toContain("orders");
  expect(container.textContent).not.toContain("orders_2025");
});
