import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import WeightLossInitialUpload from "../WeightLossInitialUpload";

// Mock the dependent components
jest.mock("../UploadImgHeader", () => {
  return function MockUploadImgHeader() {
    return <div data-testid="mock-upload-img-header">Upload Header</div>;
  };
});

jest.mock("@/components/shared/Modal/EditProfileModal/ModalWrapper", () => {
  return function MockModalWrapper({
    isOpen,
    onClose,
    children,
    title,
    modalCustomWidth,
    titleClassName,
    showHeader,
    modalBodySize,
  }: {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string;
    modalCustomWidth?: string;
    titleClassName?: string;
    showHeader?: boolean;
    modalBodySize?: string;
  }) {
    if (!isOpen) return null;
    return (
      <div data-testid="mock-modal-wrapper">
        <div>Modal Title: {title}</div>
        <div>Custom Width: {modalCustomWidth}</div>
        <div>Title Class: {titleClassName}</div>
        <div>Show Header: {showHeader ? "true" : "false"}</div>
        <div>Body Size: {modalBodySize}</div>
        <button onClick={onClose} data-testid="close-modal">
          Close Modal
        </button>
        <div>{children}</div>
      </div>
    );
  };
});

jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    onClick,
    size,
    variant,
    type,
    name,
    className,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    size?: string;
    variant?: string;
    type?: string;
    name?: string;
    className?: string;
  }) {
    return (
      <button
        onClick={onClick}
        data-testid="mock-button"
        className={className}
        type={type as "button" | "submit" | "reset"}
        name={name}
        data-size={size}
        data-variant={variant}
      >
        {children}
      </button>
    );
  };
});

jest.mock("@/icons", () => ({
  ArrowRight: function MockArrowRight({ className }: { className?: string }) {
    return (
      <div data-testid="arrow-right-icon" className={className}>
        →
      </div>
    );
  },
}));

// Mock window.location.href assignment
const mockLocationAssign = jest.fn();
Object.defineProperty(window, "location", {
  value: {
    ...window.location,
    href: "",
    assign: mockLocationAssign,
  },
  writable: true,
});

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = jest.fn(() => "mock-blob-url");
global.URL.revokeObjectURL = jest.fn();

describe("WeightLossInitialUpload Component", () => {
  const defaultProps = {
    isModalOpen: true,
    setIsModalOpen: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocationAssign.mockClear();
    (global.URL.createObjectURL as jest.Mock).mockReturnValue("mock-blob-url");
  });

  describe("rendering", () => {
    it("renders without crashing", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);
      expect(screen.getAllByText("Chart your changes")[0]).toBeInTheDocument();
    });

    it("renders the main heading and description", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      expect(screen.getAllByText("Chart your changes")[0]).toBeInTheDocument();
      expect(
        screen.getAllByText(
          /Good or bad, add your current weight and an optional photo to track your progress/
        )[0]
      ).toBeInTheDocument();
    });

    it("renders weight input with correct label and placeholder", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      expect(screen.getAllByText("Your weights")[0]).toBeInTheDocument();
      const weightInputs = screen.getAllByRole("textbox");
      expect(weightInputs[0]).toBeInTheDocument();
      expect(weightInputs[0]).toHaveValue("");
    });

    it("renders photo upload section with correct labels", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      expect(screen.getAllByText("Your photo")[0]).toBeInTheDocument();
      expect(screen.getAllByText("(optional)")[0]).toBeInTheDocument();
      expect(
        screen.getAllByText(
          "Upload your photo to help keep track of your progress."
        )[0]
      ).toBeInTheDocument();
    });

    it("renders unit conversion button with correct default text", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const conversionButtons = screen.getAllByText("Switch to imperial (lbs)");
      expect(conversionButtons[0]).toBeInTheDocument();
      expect(conversionButtons[0]).toHaveClass(
        "text-primary-red-600",
        "mt-2",
        "underline",
        "text-sm"
      );
    });

    it("renders confirm button with correct props", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      const confirmButton = buttons.find((button) =>
        button.textContent?.includes("Confirm update")
      );
      expect(confirmButton).toBeInTheDocument();
      expect(confirmButton).toHaveAttribute("data-size", "large");
      expect(confirmButton).toHaveAttribute("data-variant", "primary");
      expect(confirmButton).toHaveAttribute("type", "button");
      expect(confirmButton).toHaveAttribute("name", "confirmUpdate");
    });
  });

  describe("modal behavior", () => {
    it("shows desktop modal when isModalOpen is true", () => {
      render(<WeightLossInitialUpload {...defaultProps} isModalOpen={true} />);

      const modal = screen.getByTestId("mock-modal-wrapper");
      expect(modal).toBeInTheDocument();
      expect(modal).toHaveTextContent("Custom Width: !w-[520px]");
      expect(modal).toHaveTextContent("Show Header: false");
      expect(modal).toHaveTextContent("Body Size: !p-10");
      expect(modal).toHaveTextContent("Modal Title: ");
    });

    it("hides desktop modal when isModalOpen is false", () => {
      render(<WeightLossInitialUpload {...defaultProps} isModalOpen={false} />);

      expect(
        screen.queryByTestId("mock-modal-wrapper")
      ).not.toBeInTheDocument();
    });

    it("shows mobile view when modal is open", () => {
      render(<WeightLossInitialUpload {...defaultProps} isModalOpen={true} />);

      expect(screen.getByTestId("mock-upload-img-header")).toBeInTheDocument();
    });

    it("calls setIsModalOpen when modal close button is clicked", () => {
      const setIsModalOpen = jest.fn();
      render(
        <WeightLossInitialUpload
          {...defaultProps}
          setIsModalOpen={setIsModalOpen}
        />
      );

      const closeButton = screen.getByTestId("close-modal");
      fireEvent.click(closeButton);

      expect(setIsModalOpen).toHaveBeenCalledWith(false);
    });
  });

  describe("weight input functionality", () => {
    it("allows user to enter weight value", async () => {
      const user = userEvent.setup();
      render(<WeightLossInitialUpload {...defaultProps} />);

      const weightInputs = screen.getAllByRole("textbox");
      const weightInput = weightInputs[0];

      await user.type(weightInput, "75.5");

      expect(weightInput).toHaveValue("75.5");
    });

    it("toggles between metric and imperial units", async () => {
      const user = userEvent.setup();
      render(<WeightLossInitialUpload {...defaultProps} />);

      const conversionButton = screen.getAllByText(
        "Switch to imperial (lbs)"
      )[0];

      await user.click(conversionButton);

      expect(
        screen.getAllByText("Switch to metric (Kg)")[0]
      ).toBeInTheDocument();

      await user.click(screen.getAllByText("Switch to metric (Kg)")[0]);

      expect(
        screen.getAllByText("Switch to imperial (lbs)")[0]
      ).toBeInTheDocument();
    });

    it("starts with metric units by default", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      expect(
        screen.getAllByText("Switch to imperial (lbs)")[0]
      ).toBeInTheDocument();
    });
  });

  describe("image upload functionality", () => {
    it("displays file input when no image is uploaded", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const fileInput = screen.getAllByText("Add photo")[0];
      expect(fileInput).toBeInTheDocument();
      expect(fileInput.closest("label")).toHaveAttribute("for", "fileUpload");
    });

    it("handles image upload and displays preview", async () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const file = new File(["test"], "test.png", { type: "image/png" });
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;

      expect(fileInput).toBeInTheDocument();

      fireEvent.change(fileInput, { target: { files: [file] } });

      expect(global.URL.createObjectURL).toHaveBeenCalledWith(file);

      await waitFor(() => {
        const images = screen.getAllByAltText("Uploaded preview");
        expect(images[0]).toBeInTheDocument();
        expect(images[0]).toHaveAttribute("src", "mock-blob-url");
      });
    });

    it("shows remove button when image is uploaded", async () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const file = new File(["test"], "test.png", { type: "image/png" });
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;

      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        const removeButtons = screen
          .getAllByTestId("mock-button")
          .filter((button) => button.textContent?.includes("Remove"));
        expect(removeButtons[0]).toBeInTheDocument();
        expect(removeButtons[0]).toHaveAttribute("name", "removePhoto");
      });
    });

    it("removes image when remove button is clicked", async () => {
      const user = userEvent.setup();
      render(<WeightLossInitialUpload {...defaultProps} />);

      // Upload an image first
      const file = new File(["test"], "test.png", { type: "image/png" });
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;

      fireEvent.change(fileInput, { target: { files: [file] } });

      // Wait for image to appear
      await waitFor(() => {
        expect(
          screen.getAllByAltText("Uploaded preview")[0]
        ).toBeInTheDocument();
      });

      // Click remove button
      const removeButtons = screen
        .getAllByTestId("mock-button")
        .filter((button) => button.textContent?.includes("Remove"));
      await user.click(removeButtons[0]);

      // Check that image is removed and upload UI is back
      await waitFor(() => {
        expect(
          screen.queryByAltText("Uploaded preview")
        ).not.toBeInTheDocument();
        expect(screen.getAllByText("Add photo")[0]).toBeInTheDocument();
      });
    });

    it("accepts only image files", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;

      expect(fileInput).toHaveAttribute("accept", "image/*");
      expect(fileInput).toHaveAttribute("type", "file");
    });
  });

  describe("navigation functionality", () => {
    it("handles back button click and redirects to progress page", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const backButtons = screen.getAllByText("Go back");
      const spanElement = backButtons[0];
      const backButton = spanElement.parentElement?.querySelector("button");
      expect(backButton).toBeInTheDocument();

      fireEvent.click(backButton!);

      expect(window.location.href).toBe("/progress");
    });

    it("renders back button with correct styling", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const backButtons = screen.getAllByText("Go back");
      const spanElement = backButtons[0];
      const backButton = spanElement.parentElement?.querySelector("button");

      expect(backButton).toHaveClass("text-forge-dark-grey-600", "p-3");
      expect(spanElement).toHaveClass(
        "text-font-size-base",
        "font-normal",
        "text-forge-dark-grey-700"
      );

      const arrowIcon = screen.getAllByTestId("arrow-right-icon")[0];
      expect(arrowIcon).toHaveClass("stroke-forge-dark-grey-700", "rotate-180");
    });
  });

  describe("responsive design", () => {
    it("shows desktop modal with proper classes", () => {
      render(<WeightLossInitialUpload {...defaultProps} isModalOpen={true} />);

      const modal = screen.getByTestId("mock-modal-wrapper");
      expect(modal).toBeInTheDocument();
      expect(modal).toHaveTextContent("Custom Width: !w-[520px]");
      expect(modal).toHaveTextContent("Body Size: !p-10");
    });

    it("applies correct styling to headings and text", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const headings = screen.getAllByText("Chart your changes");
      expect(headings[0]).toHaveClass(
        "text-font-size-xxl",
        "font-medium",
        "text-forge-dark-grey-900",
        "mb-2"
      );

      const descriptions = screen.getAllByText(
        /Good or bad, add your current weight and an optional photo to track your progress/
      );
      expect(descriptions[0]).toHaveClass(
        "text-font-size-base",
        "font-normal",
        "text-forge-dark-grey-700"
      );
    });

    it("applies correct styling to weight input section", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const labels = screen.getAllByText("Your weights");
      expect(labels[0]).toHaveClass("text-forge-dark-grey-900", "font-medium");

      const weightInputs = screen.getAllByRole("textbox");
      expect(weightInputs[0]).toHaveClass(
        "w-full",
        "border",
        "border-gray-300",
        "rounded-lg",
        "p-3",
        "mt-2",
        "text-font-size-base"
      );
    });
  });

  describe("accessibility", () => {
    it("has proper form labels", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      expect(screen.getAllByText("Your weights")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Your photo")[0]).toBeInTheDocument();
    });

    it("has proper button roles and attributes", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      const confirmButton = buttons.find((button) =>
        button.textContent?.includes("Confirm update")
      );

      expect(confirmButton).toHaveAttribute("type", "button");
      expect(confirmButton).toHaveAttribute("name", "confirmUpdate");
    });

    it("has proper heading hierarchy", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const headings = screen.getAllByRole("heading", { level: 4 });
      expect(headings[0]).toHaveTextContent("Chart your changes");
    });

    it("provides meaningful alt text for uploaded images", async () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const file = new File(["test"], "test.png", { type: "image/png" });
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;

      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        const images = screen.getAllByAltText("Uploaded preview");
        expect(images[0]).toBeInTheDocument();
      });
    });
  });

  describe("edge cases", () => {
    it("handles missing props gracefully", () => {
      expect(() =>
        render(
          <WeightLossInitialUpload
            isModalOpen={false}
            setIsModalOpen={jest.fn()}
          />
        )
      ).not.toThrow();
    });

    it("handles undefined setIsModalOpen", () => {
      expect(() =>
        render(
          <WeightLossInitialUpload
            isModalOpen={true}
            setIsModalOpen={
              undefined as unknown as React.Dispatch<
                React.SetStateAction<boolean>
              >
            }
          />
        )
      ).not.toThrow();
    });

    it("handles file upload with no files selected", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;

      expect(() => {
        fireEvent.change(fileInput, { target: { files: [] } });
      }).not.toThrow();

      expect(screen.queryByAltText("Uploaded preview")).not.toBeInTheDocument();
    });

    it("handles multiple rapid unit conversions", async () => {
      const user = userEvent.setup();
      render(<WeightLossInitialUpload {...defaultProps} />);

      // Get initial button (metric mode)
      let conversionButton = screen.getAllByText("Switch to imperial (lbs)")[0];

      // Rapid clicks - clicking odd number of times should end in metric mode
      for (let i = 0; i < 3; i++) {
        await user.click(conversionButton);
        // Update button reference after each click since text changes
        if (i % 2 === 0) {
          conversionButton = screen.getAllByText("Switch to metric (Kg)")[0];
        } else {
          conversionButton = screen.getAllByText("Switch to imperial (lbs)")[0];
        }
      }

      // Should end up in imperial mode (odd number of clicks)
      expect(
        screen.getAllByText("Switch to metric (Kg)")[0]
      ).toBeInTheDocument();
    });

    it("handles weight input with various characters", async () => {
      const user = userEvent.setup();
      render(<WeightLossInitialUpload {...defaultProps} />);

      const weightInputs = screen.getAllByRole("textbox");
      const weightInput = weightInputs[0];

      await user.type(weightInput, "abc123.45xyz");

      expect(weightInput).toHaveValue("abc123.45xyz");
    });
  });

  describe("state management", () => {
    it("initializes with correct default state", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      // Weight should be empty
      const weightInputs = screen.getAllByRole("textbox");
      expect(weightInputs[0]).toHaveValue("");

      // Should be in metric mode by default
      expect(
        screen.getAllByText("Switch to imperial (lbs)")[0]
      ).toBeInTheDocument();

      // No image should be displayed
      expect(screen.queryByAltText("Uploaded preview")).not.toBeInTheDocument();
      expect(screen.getAllByText("Add photo")[0]).toBeInTheDocument();
    });

    it("maintains state across re-renders", async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <WeightLossInitialUpload {...defaultProps} />
      );

      // Set some state
      const weightInputs = screen.getAllByRole("textbox");
      await user.type(weightInputs[0], "70");

      const conversionButton = screen.getAllByText(
        "Switch to imperial (lbs)"
      )[0];
      await user.click(conversionButton);

      // Re-render with same props
      rerender(<WeightLossInitialUpload {...defaultProps} />);

      // State should be maintained within the component
      expect(weightInputs[0]).toHaveValue("70");
      expect(
        screen.getAllByText("Switch to metric (Kg)")[0]
      ).toBeInTheDocument();
    });
  });

  describe("component integration", () => {
    it("properly integrates with UploadImgHeader in mobile view", () => {
      render(<WeightLossInitialUpload {...defaultProps} isModalOpen={true} />);

      expect(screen.getByTestId("mock-upload-img-header")).toBeInTheDocument();
    });

    it("properly integrates with ModalWrapper in desktop view", () => {
      render(<WeightLossInitialUpload {...defaultProps} isModalOpen={true} />);

      const modal = screen.getByTestId("mock-modal-wrapper");
      expect(modal).toBeInTheDocument();

      // Check that content is rendered inside the modal
      expect(modal).toHaveTextContent("Chart your changes");
    });

    it("renders all content elements correctly", () => {
      render(<WeightLossInitialUpload {...defaultProps} />);

      // Main content should be present
      expect(screen.getAllByText("Chart your changes")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Your weights")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Your photo")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Confirm update")[0]).toBeInTheDocument();
    });
  });
});
