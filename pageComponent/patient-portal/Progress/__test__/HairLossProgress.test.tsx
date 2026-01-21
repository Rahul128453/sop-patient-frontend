import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import HairLossProgress from "../HairLossProgress";

// Mock the dependent components
jest.mock("../ProgressHeader", () => {
  return function MockProgressHeader({
    title,
    description,
    onAddProgress,
  }: {
    title: string;
    description?: string;
    onAddProgress: () => void;
  }) {
    return (
      <div data-testid="mock-progress-header">
        <h4 data-testid="progress-title">{title}</h4>
        {description && <p data-testid="progress-description">{description}</p>}
        <button onClick={onAddProgress} data-testid="add-progress-button">
          Add progress
        </button>
      </div>
    );
  };
});

jest.mock("@/components/shared/ProgressCard/ProgressCard", () => {
  return function MockProgressCard({
    date,
    items,
    canAddPhoto,
  }: {
    date: string;
    items: number[];
    canAddPhoto: boolean;
  }) {
    return (
      <div data-testid="mock-progress-card">
        <div data-testid="progress-date">{date}</div>
        <div data-testid="progress-items">{items.join(",")}</div>
        <div data-testid="can-add-photo">{canAddPhoto ? "true" : "false"}</div>
      </div>
    );
  };
});

describe("HairLossProgress", () => {
  const mockSetIsModalOpen = jest.fn();

  beforeEach(() => {
    mockSetIsModalOpen.mockClear();
  });

  it("renders without crashing", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    expect(screen.getByTestId("mock-progress-header")).toBeInTheDocument();
  });

  it("renders ProgressHeader with correct props", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    expect(screen.getByTestId("progress-title")).toHaveTextContent("Hair Loss");
    expect(screen.getByTestId("progress-description")).toBeInTheDocument();
    // Check that the description contains the key parts of the text
    const descriptionElement = screen.getByTestId("progress-description");
    expect(descriptionElement.textContent).toContain(
      "You can update your progress"
    );
    expect(descriptionElement.textContent).toContain("Add progress");
  });

  it("renders the correct number of ProgressCard components", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    const progressCards = screen.getAllByTestId("mock-progress-card");
    expect(progressCards).toHaveLength(3);
  });

  it("renders ProgressCard components with correct data", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    const dates = screen.getAllByTestId("progress-date");
    const items = screen.getAllByTestId("progress-items");
    const canAddPhotos = screen.getAllByTestId("can-add-photo");

    // First progress card (empty date, no items, can add photo)
    expect(dates[0]).toHaveTextContent("");
    expect(items[0]).toHaveTextContent("");
    expect(canAddPhotos[0]).toHaveTextContent("true");

    // Second progress card
    expect(dates[1]).toHaveTextContent("October, 2024");
    expect(items[1]).toHaveTextContent("1,2");
    expect(canAddPhotos[1]).toHaveTextContent("false");

    // Third progress card
    expect(dates[2]).toHaveTextContent("September 20, 2024");
    expect(items[2]).toHaveTextContent("1,2");
    expect(canAddPhotos[2]).toHaveTextContent("false");
  });

  it("calls setIsModalOpen with true when Add progress button is clicked", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    const addProgressButton = screen.getByTestId("add-progress-button");
    fireEvent.click(addProgressButton);

    expect(mockSetIsModalOpen).toHaveBeenCalledTimes(1);
    expect(mockSetIsModalOpen).toHaveBeenCalledWith(true);
  });

  it("has the correct CSS classes for the container", () => {
    const { container } = render(
      <HairLossProgress setIsModalOpen={mockSetIsModalOpen} />
    );

    const progressContainer = container.querySelector(
      ".border.border-forge-dark-grey-200.md\\:p-6.p-4.rounded-xl.bg-pure-white.mb-10"
    );

    expect(progressContainer).toBeInTheDocument();
  });

  it("maintains the same progress data structure", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    const progressCards = screen.getAllByTestId("mock-progress-card");

    // Verify we have the expected number of cards based on the progressData array
    expect(progressCards).toHaveLength(3);

    // Verify the structure matches what's expected in the component
    const dates = screen.getAllByTestId("progress-date");
    expect(dates[0]).toHaveTextContent("");
    expect(dates[1]).toHaveTextContent("October, 2024");
    expect(dates[2]).toHaveTextContent("September 20, 2024");
  });

  it("passes correct props to each ProgressCard", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    const canAddPhotos = screen.getAllByTestId("can-add-photo");

    // First card should allow adding photo
    expect(canAddPhotos[0]).toHaveTextContent("true");

    // Other cards should not allow adding photo
    expect(canAddPhotos[1]).toHaveTextContent("false");
    expect(canAddPhotos[2]).toHaveTextContent("false");
  });

  it("handles multiple clicks on Add progress button", () => {
    render(<HairLossProgress setIsModalOpen={mockSetIsModalOpen} />);

    const addProgressButton = screen.getByTestId("add-progress-button");

    fireEvent.click(addProgressButton);
    fireEvent.click(addProgressButton);
    fireEvent.click(addProgressButton);

    expect(mockSetIsModalOpen).toHaveBeenCalledTimes(3);
    expect(mockSetIsModalOpen).toHaveBeenNthCalledWith(1, true);
    expect(mockSetIsModalOpen).toHaveBeenNthCalledWith(2, true);
    expect(mockSetIsModalOpen).toHaveBeenNthCalledWith(3, true);
  });

  it("renders with TypeScript interface compliance", () => {
    // This test ensures the component accepts the required props
    const TestComponent = () => (
      <HairLossProgress setIsModalOpen={mockSetIsModalOpen} />
    );

    expect(() => render(<TestComponent />)).not.toThrow();
  });
});
