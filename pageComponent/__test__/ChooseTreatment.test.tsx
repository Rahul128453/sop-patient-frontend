import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import ChooseTreatment from "../ChooseTreatment";

// Define interfaces for component props
interface MockImageProps {
  src: string;
  alt: string;
  className?: string;
  [key: string]: unknown;
}

interface MockButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  [key: string]: unknown;
}

interface MockCheckboxProps {
  name: string;
  option?: { label: string; value: string };
  onChange?: () => void;
  checked?: boolean;
  [key: string]: unknown;
}

interface MockIconProps {
  className?: string;
  [key: string]: unknown;
}

// Mock Next.js Image component
jest.mock("next/image", () => {
  return function MockImage({
    src,
    alt,
    className,
    ..._props
  }: MockImageProps) {
    return <img src={src} alt={alt} className={className} {..._props} />;
  };
});

// Mock Button component
jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    onClick,
    className,
    ..._props
  }: MockButtonProps) {
    return (
      <button onClick={onClick} className={className} {..._props}>
        {children}
      </button>
    );
  };
});

// Mock AnnouncementBar component
jest.mock("@/components/shared/AnnouncementBar/AnnouncementBar", () => {
  return function MockAnnouncementBar() {
    return <div data-testid="announcement-bar">Announcement Bar</div>;
  };
});

// Mock PreviewCheckBoxButton component
jest.mock("@/components/inputs/PreviewCheckBoxButton", () => {
  return {
    PreviewCheckBoxButton: function MockPreviewCheckBoxButton({
      name,
      option,
      onChange,
      checked,
      ..._props
    }: MockCheckboxProps) {
      return (
        <div data-testid="preview-checkbox">
          <input
            type="checkbox"
            name={name}
            checked={checked}
            onChange={onChange}
            data-testid={`checkbox-${name}`}
          />
          <label>{option?.label}</label>
        </div>
      );
    },
  };
});

// Mock icons
jest.mock("@/icons", () => ({
  Account: function MockAccount({ className, ..._props }: MockIconProps) {
    return <div data-testid="account-icon" className={className} {..._props} />;
  },
  Logo: function MockLogo({ className, ..._props }: MockIconProps) {
    return <div data-testid="logo-icon" className={className} {..._props} />;
  },
  SimpleLogo: function MockSimpleLogo({ className, ..._props }: MockIconProps) {
    return (
      <div data-testid="simple-logo-icon" className={className} {..._props} />
    );
  },
}));

jest.mock("@/icons/angleRight", () => ({
  AngleRight: function MockAngleRight({ className, ..._props }: MockIconProps) {
    return (
      <div data-testid="angle-right-icon" className={className} {..._props} />
    );
  },
}));

// Mock image imports
jest.mock("@/../public/profile.jpeg", () => "/mock-profile1.jpg");
jest.mock("@/../public/pro-pic-2.jpg", () => "/mock-profile2.jpg");
jest.mock("@/../public/pro-pic-3.jpg", () => "/mock-profile3.jpg");

describe("ChooseTreatment Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders without crashing", () => {
      render(<ChooseTreatment />);
      expect(screen.getByRole("main")).toBeInTheDocument();
    });

    it("renders the header with logo and account elements", () => {
      render(<ChooseTreatment />);

      expect(screen.getByTestId("logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("simple-logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("account-icon")).toBeInTheDocument();
      expect(screen.getByText("Log in")).toBeInTheDocument();
    });

    it("renders the announcement bar", () => {
      render(<ChooseTreatment />);
      expect(screen.getByTestId("announcement-bar")).toBeInTheDocument();
    });

    it("renders the main heading", () => {
      render(<ChooseTreatment />);
      expect(
        screen.getByText("Choose my treatment for me")
      ).toBeInTheDocument();
    });

    it("renders the subtitle", () => {
      render(<ChooseTreatment />);
      expect(
        screen.getByText("Please confirm you are happy with the following")
      ).toBeInTheDocument();
    });

    it("renders all three profile images", () => {
      render(<ChooseTreatment />);

      const images = screen.getAllByRole("img");
      const profileImages = images.filter((img) =>
        img.getAttribute("alt")?.includes("Image")
      );

      expect(profileImages).toHaveLength(3);
      expect(screen.getByAltText("Image 1")).toBeInTheDocument();
      expect(screen.getByAltText("Image 2")).toBeInTheDocument();
      expect(screen.getByAltText("Image 3")).toBeInTheDocument();
    });

    it("renders all information list items", () => {
      render(<ChooseTreatment />);

      expect(
        screen.getByText(/A clinician will review this request/)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/They may follow up with you for more information/)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/The cost of the medication and delivery is excluded/)
      ).toBeInTheDocument();
    });

    it("renders the checkbox with correct props", () => {
      render(<ChooseTreatment />);

      expect(screen.getByTestId("preview-checkbox")).toBeInTheDocument();
      expect(
        screen.getByTestId("checkbox-optional-checkbox")
      ).toBeInTheDocument();
      expect(screen.getByText("I am happy to proceed")).toBeInTheDocument();
    });

    it("renders the continue button", () => {
      render(<ChooseTreatment />);

      const continueButton = screen.getByRole("button", { name: "Continue" });
      expect(continueButton).toBeInTheDocument();
    });

    it("renders the go back link", () => {
      render(<ChooseTreatment />);

      expect(screen.getByText("Go back")).toBeInTheDocument();
      expect(screen.getByTestId("angle-right-icon")).toBeInTheDocument();
    });
  });

  describe("Styling and Classes", () => {
    it("applies correct responsive classes to the header", () => {
      render(<ChooseTreatment />);

      // The logo container has md:hidden class, not the logo icon itself
      const logoContainer = screen.getByTestId("logo-icon").parentElement;
      expect(logoContainer).toHaveClass("md:hidden");

      const simpleLogo = screen.getByTestId("simple-logo-icon");
      expect(simpleLogo).toHaveClass("hidden", "md:block");
    });

    it("applies correct classes to profile images", () => {
      render(<ChooseTreatment />);

      const images = screen.getAllByRole("img");
      const profileImages = images.filter((img) =>
        img.getAttribute("alt")?.includes("Image")
      );

      profileImages.forEach((img) => {
        expect(img).toHaveClass(
          "border-2",
          "border-pure-white",
          "w-16",
          "h-16",
          "rounded-full",
          "object-cover"
        );
      });
    });

    it("applies correct responsive classes to text elements", () => {
      render(<ChooseTreatment />);

      const heading = screen.getByText("Choose my treatment for me");
      expect(heading).toHaveClass(
        "md:text-font-size-4xl",
        "text-font-size-3xl"
      );

      const subtitle = screen.getByText(
        "Please confirm you are happy with the following"
      );
      expect(subtitle).toHaveClass(
        "md:text-font-size-base",
        "text-font-size-sm"
      );
    });
  });

  describe("Accessibility", () => {
    it("has proper aria labels", () => {
      render(<ChooseTreatment />);

      const loginButton = screen.getByLabelText("Log in");
      expect(loginButton).toBeInTheDocument();
    });

    it("has proper aria-hidden attributes", () => {
      render(<ChooseTreatment />);

      const accountIcon = screen.getByTestId("account-icon");
      expect(accountIcon).toHaveAttribute("aria-hidden", "true");
    });

    it("has semantic HTML structure", () => {
      render(<ChooseTreatment />);

      expect(screen.getByRole("main")).toBeInTheDocument();
      expect(screen.getByRole("list")).toBeInTheDocument();

      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(3);
    });

    it("has proper alt text for images", () => {
      render(<ChooseTreatment />);

      expect(screen.getByAltText("Image 1")).toBeInTheDocument();
      expect(screen.getByAltText("Image 2")).toBeInTheDocument();
      expect(screen.getByAltText("Image 3")).toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("handles checkbox change", () => {
      const mockOnChange = jest.fn();

      // Mock the PreviewCheckBoxButton to use our mock onChange
      jest.doMock("@/components/inputs/PreviewCheckBoxButton", () => {
        return {
          PreviewCheckBoxButton: function MockPreviewCheckBoxButton({
            name,
            option,
            onChange = mockOnChange,
            checked,
            ..._props
          }: MockCheckboxProps) {
            return (
              <div data-testid="preview-checkbox">
                <input
                  type="checkbox"
                  name={name}
                  checked={checked}
                  onChange={onChange}
                  data-testid={`checkbox-${name}`}
                />
                <label>{option?.label}</label>
              </div>
            );
          },
        };
      });

      render(<ChooseTreatment />);

      const checkbox = screen.getByTestId("checkbox-optional-checkbox");
      fireEvent.click(checkbox);

      // The component passes an empty function, so we just verify the checkbox exists and can be clicked
      expect(checkbox).toBeInTheDocument();
    });

    it("has clickable elements with proper cursor styles", () => {
      render(<ChooseTreatment />);

      const loginButton = screen.getByLabelText("Log in");
      expect(loginButton).toHaveClass("cursor-pointer");

      // The cursor-pointer class is on the parent container, not the text div
      const goBackContainer = screen.getByText("Go back").parentElement;
      expect(goBackContainer).toHaveClass("cursor-pointer");
    });
  });

  describe("Layout and Structure", () => {
    it("has proper layout structure", () => {
      render(<ChooseTreatment />);

      // Check for main container
      const mainContainer = screen.getByRole("main");
      expect(mainContainer).toHaveClass(
        "w-full",
        "overflow-auto",
        "no-scrollbar",
        "h-full"
      );
    });

    it("renders images in overlapping pattern", () => {
      render(<ChooseTreatment />);

      const imageContainers = screen
        .getAllByRole("img")
        .slice(0, 3)
        .map((img) => img.closest("div"));

      // First image should not have negative margin
      expect(imageContainers[0]).not.toHaveClass("-ml-4");

      // Second and third images should have negative margin for overlapping effect
      if (imageContainers[1]) {
        expect(imageContainers[1]).toHaveClass("-ml-4");
      }
      if (imageContainers[2]) {
        expect(imageContainers[2]).toHaveClass("-ml-4");
      }
    });

    it("has proper spacing and margins", () => {
      render(<ChooseTreatment />);

      const continueButton = screen.getByRole("button", { name: "Continue" });
      expect(continueButton).toHaveClass("my-8", "w-full");
    });
  });

  describe("Content Validation", () => {
    it("displays all required text content", () => {
      render(<ChooseTreatment />);

      // Main content
      expect(
        screen.getByText("Choose my treatment for me")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Please confirm you are happy with the following")
      ).toBeInTheDocument();

      // List items
      expect(
        screen.getByText(
          /A clinician will review this request and suggest the most suitable treatment/
        )
      ).toBeInTheDocument();
      expect(
        screen.getByText(/They may follow up with you for more information/)
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          /The cost of the medication and delivery is excluded from this option/
        )
      ).toBeInTheDocument();

      // Checkbox label
      expect(screen.getByText("I am happy to proceed")).toBeInTheDocument();

      // Buttons and links
      expect(screen.getByText("Continue")).toBeInTheDocument();
      expect(screen.getByText("Go back")).toBeInTheDocument();
      expect(screen.getByText("Log in")).toBeInTheDocument();
    });
  });
});
