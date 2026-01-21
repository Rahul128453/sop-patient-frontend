import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import HairLossUploadExample from "../HairLossUploadExample";

// Mock next/navigation
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/progress",
  useSearchParams: () => new URLSearchParams(),
}));

// Mock Next.js Image component
jest.mock("next/image", () => {
  return function MockImage({
    src,
    alt,
    width,
    height,
    className,
    ...props
  }: {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
    [key: string]: unknown;
  }) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        data-testid="mock-image"
        {...props}
      />
    );
  };
});

// Mock UploadImgHeader component
jest.mock("../UploadImgHeader", () => {
  return function MockUploadImgHeader() {
    return <div data-testid="mock-upload-img-header">Upload Header</div>;
  };
});

// Mock Button component
jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    onClick,
    size,
    variant,
    className,
    ..._props
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    size?: string;
    variant?: string;
    className?: string;
    [key: string]: unknown;
  }) {
    return (
      <button
        onClick={onClick}
        data-testid="mock-button"
        data-size={size}
        data-variant={variant}
        className={className}
      >
        {children}
      </button>
    );
  };
});

// Mock ModalWrapper component
jest.mock("@/components/shared/Modal/EditProfileModal/ModalWrapper", () => {
  return function MockModalWrapper({
    isOpen,
    onClose,
    children,
    title,
    modalCustomWidth,
    modalBodySize,
    showHeader,
  }: {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string;
    modalCustomWidth?: string;
    modalBodySize?: string;
    showHeader?: boolean;
  }) {
    if (!isOpen) return null;
    return (
      <div data-testid="mock-modal-wrapper">
        <div data-testid="modal-title">{title}</div>
        <div data-testid="modal-custom-width">{modalCustomWidth}</div>
        <div data-testid="modal-body-size">{modalBodySize}</div>
        <div data-testid="show-header">{showHeader ? "true" : "false"}</div>
        <button onClick={onClose} data-testid="modal-close-button">
          Close Modal
        </button>
        <div data-testid="modal-children">{children}</div>
      </div>
    );
  };
});

describe("HairLossUploadExample", () => {
  const mockSetIsModalOpen = jest.fn();
  const mockSetIsInitialUploadOpen = jest.fn();

  const defaultProps = {
    isModalOpen: true,
    setIsModalOpen: mockSetIsModalOpen,
    setIsInitialUploadOpen: mockSetIsInitialUploadOpen,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock console.log to avoid console output in tests
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("Component Rendering", () => {
    it("renders without crashing", () => {
      render(<HairLossUploadExample {...defaultProps} />);
      expect(screen.getByTestId("mock-modal-wrapper")).toBeInTheDocument();
    });

    it("renders nothing when modal is closed", () => {
      render(<HairLossUploadExample {...defaultProps} isModalOpen={false} />);
      expect(
        screen.queryByTestId("mock-modal-wrapper")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("mock-upload-img-header")
      ).not.toBeInTheDocument();
    });

    it("renders both desktop and mobile versions when modal is open", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      // Desktop version (ModalWrapper)
      expect(screen.getByTestId("mock-modal-wrapper")).toBeInTheDocument();

      // Mobile version (UploadImgHeader)
      expect(screen.getByTestId("mock-upload-img-header")).toBeInTheDocument();
    });
  });

  describe("Desktop Modal Version", () => {
    it("renders modal with correct props", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      expect(screen.getByTestId("modal-custom-width")).toHaveTextContent(
        "!w-[520px]"
      );
      expect(screen.getByTestId("modal-body-size")).toHaveTextContent("!p-12");
      expect(screen.getByTestId("show-header")).toHaveTextContent("false");
      expect(screen.getByTestId("modal-title")).toHaveTextContent("");
    });

    it("renders correct title and description in desktop modal", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const hairlineTitles = screen.getAllByText("Hairline");
      // Desktop and mobile versions
      expect(hairlineTitles).toHaveLength(2);
      expect(hairlineTitles[0]).toBeInTheDocument();

      const descriptions = screen.getAllByText(
        /Tilt your head slightly forward and capture as much of your hairline as possible/
      );
      // Desktop and mobile versions
      expect(descriptions).toHaveLength(2);
      expect(descriptions[0]).toBeInTheDocument();
    });

    it("renders example image with correct props in desktop modal", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const images = screen.getAllByTestId("mock-image");
      // First image is desktop version
      const desktopImage = images[0];

      expect(desktopImage).toHaveAttribute("alt", "example_view");
      expect(desktopImage).toHaveAttribute("width", "248");
      expect(desktopImage).toHaveAttribute("height", "310");
      // Image src will contain hairline.png regardless of environment
      expect(desktopImage.getAttribute("src")).toContain("hairline.png");
    });

    it("renders Add photos now button in desktop modal", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      // First button is desktop version
      const addPhotosButton = buttons[0];

      expect(addPhotosButton).toHaveTextContent("Add photos now");
      expect(addPhotosButton).toHaveAttribute("data-size", "large");
      expect(addPhotosButton).toHaveAttribute("data-variant", "primary");
    });

    it("closes modal when close button is clicked", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const closeButton = screen.getByTestId("modal-close-button");
      fireEvent.click(closeButton);

      expect(mockSetIsModalOpen).toHaveBeenCalledTimes(1);
      expect(mockSetIsModalOpen).toHaveBeenCalledWith(false);
    });
  });

  describe("Mobile Full-page Version", () => {
    it("renders UploadImgHeader in mobile version", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      expect(screen.getByTestId("mock-upload-img-header")).toBeInTheDocument();
    });

    it("renders correct title and description in mobile version", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      // Should have 2 instances of "Hairline" (desktop + mobile)
      const hairlineTitles = screen.getAllByText("Hairline");
      expect(hairlineTitles).toHaveLength(2);

      // Should have 2 instances of the description (desktop + mobile)
      const descriptions = screen.getAllByText(
        /Tilt your head slightly forward and capture as much of your hairline as possible/
      );
      expect(descriptions).toHaveLength(2);
    });

    it("renders example image with correct props in mobile version", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const images = screen.getAllByTestId("mock-image");
      // Second image is mobile version
      const mobileImage = images[1];

      expect(mobileImage).toHaveAttribute("alt", "example_view");
      expect(mobileImage).toHaveAttribute("width", "248");
      expect(mobileImage).toHaveAttribute("height", "310");
      // Image src will depend on current NODE_ENV
      expect(mobileImage).toHaveAttribute("src");
    });

    it("renders Add photos now button in mobile version", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      // Second button is mobile version
      const mobileAddPhotosButton = buttons[1];

      expect(mobileAddPhotosButton).toHaveTextContent("Add photos now");
      expect(mobileAddPhotosButton).toHaveAttribute("data-size", "large");
      expect(mobileAddPhotosButton).toHaveAttribute("data-variant", "primary");
    });
  });

  describe("Button Interactions", () => {
    it("navigates to progress-capture when Add photos now button is clicked (desktop)", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      const desktopButton = buttons[0];

      fireEvent.click(desktopButton);

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/progress-capture");
    });

    it("navigates to progress-capture when Add photos now button is clicked (mobile)", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      const mobileButton = buttons[1];

      fireEvent.click(mobileButton);

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/progress-capture");
    });

    it("handles multiple button clicks", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      const button = buttons[0];

      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      expect(mockPush).toHaveBeenCalledTimes(3);
      expect(mockPush).toHaveBeenNthCalledWith(1, "/progress-capture");
      expect(mockPush).toHaveBeenNthCalledWith(2, "/progress-capture");
      expect(mockPush).toHaveBeenNthCalledWith(3, "/progress-capture");
    });
  });

  describe("Props Handling", () => {
    it("passes correct props to ModalWrapper", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      expect(screen.getByTestId("modal-custom-width")).toHaveTextContent(
        "!w-[520px]"
      );
      expect(screen.getByTestId("modal-body-size")).toHaveTextContent("!p-12");
      expect(screen.getByTestId("show-header")).toHaveTextContent("false");
    });

    it("accepts all required props without errors", () => {
      const testProps = {
        isModalOpen: true,
        setIsModalOpen: jest.fn(),
        setIsInitialUploadOpen: jest.fn(),
      };

      expect(() =>
        render(<HairLossUploadExample {...testProps} />)
      ).not.toThrow();
    });

    it("logs props to console for debugging", () => {
      const consoleSpy = jest.spyOn(console, "log");

      render(<HairLossUploadExample {...defaultProps} />);

      expect(consoleSpy).toHaveBeenCalledWith("isModalOpen", true);
      expect(consoleSpy).toHaveBeenCalledWith(
        "setIsModalOpen",
        mockSetIsModalOpen
      );
    });
  });

  describe("Conditional Rendering", () => {
    it("renders both desktop and mobile versions when isModalOpen is true", () => {
      render(<HairLossUploadExample {...defaultProps} isModalOpen={true} />);

      expect(screen.getByTestId("mock-modal-wrapper")).toBeInTheDocument();
      expect(screen.getByTestId("mock-upload-img-header")).toBeInTheDocument();
    });

    it("renders nothing when isModalOpen is false", () => {
      render(<HairLossUploadExample {...defaultProps} isModalOpen={false} />);

      expect(
        screen.queryByTestId("mock-modal-wrapper")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("mock-upload-img-header")
      ).not.toBeInTheDocument();
    });
  });

  describe("CSS Classes and Styling", () => {
    it("applies correct CSS classes to buttons", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const buttons = screen.getAllByTestId("mock-button");
      buttons.forEach((button) => {
        expect(button).toHaveClass("!rounded-full");
        expect(button).toHaveClass("font-medium");
        expect(button).toHaveClass("text-font-size-base");
        expect(button).toHaveClass("w-full");
        expect(button).toHaveClass("bg-primary-red-600");
      });
    });

    it("renders Example badge on images", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const exampleBadges = screen.getAllByText("Example");
      // One for desktop, one for mobile
      expect(exampleBadges).toHaveLength(2);
    });
  });

  describe("Environment-based Image URLs", () => {
    it("renders image with appropriate source path", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const images = screen.getAllByTestId("mock-image");
      images.forEach((image) => {
        const src = image.getAttribute("src");
        // Should contain hairline.png regardless of environment
        expect(src).toContain("hairline.png");
        // Should be either development or production path
        expect(src === "/hairline.png" || src === "/users/hairline.png").toBe(
          true
        );
      });
    });
  });

  describe("Accessibility", () => {
    it("provides proper alt text for images", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const images = screen.getAllByTestId("mock-image");
      images.forEach((image) => {
        expect(image).toHaveAttribute("alt", "example_view");
      });
    });

    it("renders proper heading structure", () => {
      render(<HairLossUploadExample {...defaultProps} />);

      const headings = screen.getAllByRole("heading", { level: 4 });
      // One for desktop, one for mobile
      expect(headings).toHaveLength(2);
      headings.forEach((heading) => {
        expect(heading).toHaveTextContent("Hairline");
      });
    });
  });
});
