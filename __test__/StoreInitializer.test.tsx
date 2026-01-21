import { render, screen } from "@testing-library/react";

import StoreInitializer from "../StoreInitializer";

// Mock store hooks
const mockSetToken = jest.fn();
const mockClearToken = jest.fn();

jest.mock("@/store/useStore", () => ({
  useUserStore: jest.fn((selector) => {
    const store = {
      setToken: mockSetToken,
      clearToken: mockClearToken,
    };
    return selector(store);
  }),
}));

describe("StoreInitializer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders children correctly", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <StoreInitializer token="test-token">
        <TestChild />
      </StoreInitializer>
    );

    expect(screen.getByText("Test Child")).toBeInTheDocument();
  });

  it("sets token when token is provided", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <StoreInitializer token="test-token">
        <TestChild />
      </StoreInitializer>
    );

    expect(mockSetToken).toHaveBeenCalledWith("test-token");
    expect(mockClearToken).not.toHaveBeenCalled();
  });

  it("clears token when no token is provided", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <StoreInitializer>
        <TestChild />
      </StoreInitializer>
    );

    expect(mockClearToken).toHaveBeenCalled();
    expect(mockSetToken).not.toHaveBeenCalled();
  });

  it("clears token when token is undefined", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <StoreInitializer token={undefined}>
        <TestChild />
      </StoreInitializer>
    );

    expect(mockClearToken).toHaveBeenCalled();
    expect(mockSetToken).not.toHaveBeenCalled();
  });

  it("clears token when token is empty string", () => {
    const TestChild = () => <div>Test Child</div>;

    render(
      <StoreInitializer token="">
        <TestChild />
      </StoreInitializer>
    );

    expect(mockClearToken).toHaveBeenCalled();
    expect(mockSetToken).not.toHaveBeenCalled();
  });

  it("updates store when token changes", () => {
    const TestChild = () => <div>Test Child</div>;

    const { rerender } = render(
      <StoreInitializer token="initial-token">
        <TestChild />
      </StoreInitializer>
    );

    expect(mockSetToken).toHaveBeenCalledWith("initial-token");

    // Clear previous calls
    jest.clearAllMocks();

    rerender(
      <StoreInitializer token="new-token">
        <TestChild />
      </StoreInitializer>
    );

    expect(mockSetToken).toHaveBeenCalledWith("new-token");
  });

  it("switches from token to no token", () => {
    const TestChild = () => <div>Test Child</div>;

    const { rerender } = render(
      <StoreInitializer token="initial-token">
        <TestChild />
      </StoreInitializer>
    );

    expect(mockSetToken).toHaveBeenCalledWith("initial-token");

    // Clear previous calls
    jest.clearAllMocks();

    rerender(
      <StoreInitializer>
        <TestChild />
      </StoreInitializer>
    );

    expect(mockClearToken).toHaveBeenCalled();
    expect(mockSetToken).not.toHaveBeenCalled();
  });

  it("switches from no token to token", () => {
    const TestChild = () => <div>Test Child</div>;

    const { rerender } = render(
      <StoreInitializer>
        <TestChild />
      </StoreInitializer>
    );

    expect(mockClearToken).toHaveBeenCalled();

    // Clear previous calls
    jest.clearAllMocks();

    rerender(
      <StoreInitializer token="new-token">
        <TestChild />
      </StoreInitializer>
    );

    expect(mockSetToken).toHaveBeenCalledWith("new-token");
    expect(mockClearToken).not.toHaveBeenCalled();
  });

  it("renders children as React Fragment", () => {
    const TestChild1 = () => <div>Child 1</div>;
    const TestChild2 = () => <div>Child 2</div>;

    render(
      <StoreInitializer token="test-token">
        <TestChild1 />
        <TestChild2 />
      </StoreInitializer>
    );

    expect(screen.getByText("Child 1")).toBeInTheDocument();
    expect(screen.getByText("Child 2")).toBeInTheDocument();
  });
});
