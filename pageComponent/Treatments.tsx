"use client";
import { gql, useMutation, useQuery } from "@apollo/client";
import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { ProgressBarItem } from "../shared/Stepper/stepper";
import SkeletonTreatmentPageLoader from "../shared/Loader/SkeletonTreatmentLoader";

import Button from "@/components/shared/Button";
import AnnouncementBar from "@/components/shared/AnnouncementBar/AnnouncementBar";
import { Account, Help, Logo } from "@/icons";
import TreatmentOption from "@/components/shared/TreatmentOption/TreatmentOption";
import {
  getRecommendedProduct,
  getProductVariants,
  getAddOnProducts,
  fetchBasket,
  CustomCheckoutBasket,
  ProductVariantsResponse,
  ProductVariantsResponseNode,
} from "@/services/treatment/treatmentService";
import { HeaderStepper } from "@/components/shared/Stepper";
import { Sections } from "@/types/type";
import { AngleRight } from "@/icons/angleRight";
import ImageTextBtnCard from "@/components/shared/ImageTextBtnCard/ImageTextBtnCard";
import { Verified } from "@/icons/verified";
import { useUserStore } from "@/store/useStore";
import {
  formatCurrency,
  handleGetCookie,
  handleSetCookie,
} from "@/utils/helper";
import {
  logAddToCart,
  logRemoveFromCart,
  logSelectItem,
  logViewItemList,
} from "@/utils/events-track";
// import { FooterIconOne } from "@/icons/FooterIconOne";
// import { FooterIconTwo } from "@/icons/FooterIconTwo";
import { FooterIconThree } from "@/icons/FooterIconThree";
import { AddOnDetails } from "@/components/shared/ImageTextBtnCard/types";
import { useZendeskWidget } from "@/hooks/useZendeskWidget";
import { fetchCustomProducts } from "@/graphql/services/productService";

export interface Treatment {
  node: {
    media: { url: string }[];
    id: string;
    globalProductId: string;
    name: string;
    directionForUse: string;
    productType: {
      name: string;
      id: string;
    };
    defaultVariant: {
      pricing: {
        salePrice: {
          net: {
            amount: number;
            currency: string;
          };
        };
        retailPrice: {
          net: {
            amount: number;
            currency: string;
          };
        };
      };
      id: string;
      globalVariantId: string;
    };
    subscriptions: {
      subscriptionStatus: string;
      subscriptionType: string;
      usp1: string;
      usp2: string;
      usp3: string;
      usp4: string;
      overview: string;
      fromSalePrice: {
        amount: number;
        currency: string;
      };
      fromRetailPrice: {
        amount: number;
        currency: string;
      };
    }[];
    tagline: string;
    usp1: string;
    usp2: string;
    usp3: string;
    productGroups: {
      id: string;
      name: string;
    }[];
  };
}

export interface ProductVariant {
  id: string;
  label: string;
  labelText: string;
  currency?: string;
  amount?: string;
  price: string;
  discountedPrice: string;
  isRecommended: boolean;
  subscriptionAvailable: boolean;
  multiOptionAvailable: boolean;
  moreInfoLink: string;
  groupName: string;
  isChecked: boolean;
  hideMoreInfo: boolean;
  hidableText: boolean;
  stockStatus: string;
  key: number;
  quantityOptions?: {
    id: string;
    quantity: string;
    price: string;
    stockStatus: string;
    discountedPrice: string;
    quantityMeasurementUnit: string;
    packSize: string;
  }[];
  subscriptionId?: string;
  variantSubscriptionMap?: Record<string, string>;
  quantityFrequenciesMap?: Record<
    string,
    { id: string; displayValue: string }[] | undefined
  >;
  frequencies?: { id: string; displayValue: string }[];
}

export interface upsellProductNode {
  node: {
    id: string;
    name: string;
    globalProductId: string;
    productType: {
      name: string;
      id: string;
    };
    conditions?: {
      name: string;
    }[];
    media: [
      {
        id: string;
        url: string;
      },
    ];
    defaultVariant: {
      id: string;
      globalVariantId: string;
      name?: string;
      pricing: {
        salePrice: {
          net: {
            amount: string;
            currency: string;
          };
        };
        retailPrice: {
          net: {
            amount: string;
            currency: string;
          };
        };
      };
    };
    usp1: string;
    usp2: string;
    usp3: string;
    tagline: string;
    productGroups?: {
      id: string;
      name: string;
    }[];
  };
}

export interface ProductOption {
  node: {
    id: string;
    name: string;
    directionForUse?: string;
    globalProductId: string;
    media: { url: string }[];
    defaultVariant: {
      id: string;
      globalVariantId: string;
      pricing: {
        salePrice?: {
          net: {
            amount: number;
            currency: string;
          };
        };
        retailPrice: {
          net: {
            amount: number;
            currency: string;
          };
        };
      };
    };
    subscriptions: {
      subscriptionStatus: string;
      subscriptionType: string;
      overview: string;
      usp1?: string;
      usp2?: string;
      usp3?: string;
      usp4?: string;
      fromSalePrice?: {
        amount: number;
        currency: string;
      };
      fromRetailPrice?: {
        amount: number;
        currency: string;
      };
    }[];
    productType: {
      name: string;
      id: string;
    };
    tagline: string;
    usp1: string;
    usp2: string;
    usp3: string;
    productGroups: {
      id: string;
      name: string;
    }[];
  };
}

interface Variant {
  id: string;
  strength: string;
  strengthMeasurementUnit: string;
  qty: number;
  qtyMeasurementUnit: string;
  packSize: string;
  pricing: {
    retailPrice: { net: { amount: number; currency?: string } };
    salePrice: { net: { amount: number; currency?: string } };
  };
  stockStatus: "available" | "running_low" | "back_soon";
  subscriptions: [
    {
      id: string;
      subscriptionRetailAmount: {
        amount: string;
      };
      subscriptionSaleAmount: {
        currency?: string;
        amount: string;
      };
      subscription: {
        subscriptionType: string;
      };
      frequencies: [];
    },
  ];
}

interface CustomErrorResponse {
  data?: {
    errors?: {
      message: string;
    };
  };
}

export type BasketItem =
  CustomCheckoutBasket["data"]["customCheckout"]["lines"][number];

// Add this with your other interfaces/types
export enum PurchaseType {
  ONE_TIME = "ONE_TIME",
  SUBSCRIPTION = "SUBSCRIPTION",
}

const Treatments = ({
  assessmentId,
  treatmentsId,
}: {
  assessmentId?: string;
  treatmentsId: string;
}) => {
  const { user } = useUserStore();
  useZendeskWidget();
  const id = treatmentsId;

  const router = useRouter();
  const searchParams = useSearchParams();

  // State to track selected addon product IDs
  const [selectedAddonProducts, setSelectedAddonProducts] = useState<string[]>(
    []
  );

  const [selectedOption, setSelectedOption] = useState<PurchaseType>();
  const [productResponse, setProductResponse] = useState<Treatment[]>([]);

  const [upsellProductResponse, setUpsellProductResponse] = useState<
    upsellProductNode[]
  >([]);
  const [addOnDetails, setAddOnDetails] = useState<AddOnDetails>({});

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [currentStep, setCurrentStep] = useState<number | null>(null);
  const [selectedTreatment, setSelectedTreatment] = useState<string | null>(
    null
  );
  const [uniqueTreatmentId, setUniqueTreatmentId] = useState("");
  const [selectedTreatmentData, setSelectedTreatmentData] = useState<{
    conditions: { name: string }[];
    title: string;
    type: string;
  } | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);

  const [activeStep, setActiveStep] = useState(2);
  const [sections] = useState<Sections[]>([]);
  const [currentQuestionIndex] = useState(0);
  const [showQuestions, setShowQuestions] = useState(false);
  const [isPreviewLastQuestion, setIsPreviewLastQuestion] = useState(false);
  const isSecondLastQuestionInLastSection = false;
  const [strengthOptions, setStrengthOptions] = useState<ProductVariant[]>([]);
  const [buttonDisableState, setButtonDisableState] = useState("");
  const [token, setToken] = useState("");
  const [basket_id, setBasket_id] = useState("");

  // State to track the number of items to display
  const [visibleCount, setVisibleCount] = useState(5);

  const [activeTab, setActiveTab] = useState("STEP_UP");

  const [finalSelectedId, setFinalSelectedId] = useState("");

  const [selectedFrequencyId, setSelectedFrequencyId] = useState("");

  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState("");

  const [basketInfo, setBasketInfo] = useState<BasketItem[]>([]);

  // Add this state at the top with other state declarations
  const [hasInitialized, setHasInitialized] = useState(false);
  const [hasInitializedFromUrl, setHasInitializedFromUrl] = useState(false);

  const [hideVariants, setHideVariants] = useState<string[]>(() => []);

  const [basketButtonDisabled, setBasketButtonDisabled] = useState(false);

  const getCookiesData = async () => {
    const tokenData = await handleGetCookie("token");
    setToken(tokenData?.value);
    // const basketData = await handleGetCookie("basket_id");
    // setBasket_id(basketData?.value);
  };
  useEffect(() => {
    getCookiesData();
  }, []);

  // Handler for "Show more treatments" button
  const handleShowMore = () => {
    setVisibleCount((prevCount) => prevCount + 5);
  };

  // Function to add or remove a product ID
  const handleProductSelection = (productId: string) => {
    setSelectedAddonProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );

    // Update URL params immediately when addon products are selected/deselected
    const params = new URLSearchParams(searchParams?.toString());

    // Get the updated addon products list
    let updatedAddonProducts = [...selectedAddonProducts];
    if (updatedAddonProducts.includes(productId)) {
      updatedAddonProducts = updatedAddonProducts.filter(
        (id) => id !== productId
      );
    } else {
      updatedAddonProducts = [...updatedAddonProducts, productId];
    }

    // Find the addon product names from the upsellProductResponse
    if (updatedAddonProducts.length > 0) {
      const addonNames = updatedAddonProducts
        .map((id) => {
          const product = upsellProductResponse?.find(
            (p) => p?.node?.id === id
          );
          return product?.node?.name;
        })
        .filter(Boolean)
        .join(",");

      params.set("addon", addonNames);
    } else {
      params.delete("addon");
    }

    router.push(`?${params.toString()}`, { scroll: false });
  };

  const calculateProgress = (currentStep: number): number => {
    return ((currentStep ?? 0) + 1) * 20;
  };

  const progressBarItems: ProgressBarItem[] = [
    {
      id: 1,
      name: "Getting started",
      progress: 100,
    },
    {
      id: 2,
      name: "Consultation",
      progress: 100,
    },
    {
      id: 3,
      name: "Treatment",
      progress: calculateProgress(currentStep as number),
    },
  ];

  /**
   * Fetches recommended products for a given ID and updates the state with the results.
   *
   * - Sets the `loadingProducts` state to true while the data is being fetched.
   * - Makes an API call to retrieve recommended products for the provided `id`.
   * - Handles the following scenarios:
   *   - Displays an error toast if no products are found.
   *   - Updates the `productResponse` state with the retrieved products.
   *   - Sets `loadingProducts` to false once the fetch is complete.
   * - Catches and handles errors gracefully:
   *   - Logs the error to the console for debugging.
   *   - Displays a toast notification with a custom error message, if available,
   *     or a generic error message otherwise.
   *
   * Dependencies:
   * - `id`: The ID used to fetch the recommended products.
   * - `getRecommendedProduct`: Function for fetching the recommended products.
   * - `setLoadingProducts`: State updater for loading status.
   * - `setProductResponse`: State updater for storing the product response.
   * - `toast`: Utility for displaying error notifications.
   */
  const fetchRecommendedProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      const response = await getRecommendedProduct(id);
      const resStatus = response?.status?.success;
      const responseData = response?.data;
      if (!resStatus! && responseData.recommendedProductIds.length) {
        toast.error("No Products Found!");
      }
      const upsellProducts = await fetchCustomProducts({
        first: response.data?.recommendedProductIds.length,
        channel: "forge-au",
        filter: {
          ids: response.data.recommendedProductIds,
          isPublished: true,
          productTypeNames: ["Prescription"],
        },
      });
      logViewItemList({
        products: upsellProducts?.customProducts?.edges,
      });
      setProductResponse(upsellProducts?.customProducts?.edges);
      setHideVariants(response?.data?.hide_variant_ids ?? []);
    } catch (error) {
      const customError = error as { response?: CustomErrorResponse };
      console.error("Error fetching recommended products:", customError);

      const errorMessage =
        customError.response?.data?.errors?.message ??
        "An unexpected error occurred";
      toast.error(errorMessage);
    } finally {
      setLoadingProducts(false);
    }
  }, [id]);

  /**
   * Fetches add-on products for a given ID and updates the state with the results.
   *
   * - Sets the `loadingProducts` state to true while the data is being fetched.
   * - Makes an API call to retrieve add-on products associated with the provided `id`.
   * - Updates the `upsellProductResponse` state with the retrieved add-on products.
   * - Sets `loadingProducts` to false once the fetch is complete.
   * - Catches and handles errors:
   *   - Logs any errors to the console for debugging.
   *
   * Dependencies:
   * - `id`: The ID used to fetch the add-on products.
   * - `getAddOnProducts`: Function for fetching the add-on products.
   * - `setLoadingProducts`: State updater for the loading status.
   * - `setUpsellProductResponse`: State updater for storing the fetched add-on product response.
   */
  const fetchAddOnProducts = useCallback(async () => {
    try {
      const response = await getAddOnProducts(id);
      const resStatus = response?.status?.success;
      if (!resStatus && !response.data?.length) {
        throw new Error("Upsell Products Not Found");
      }
      const upsellProducts = await fetchCustomProducts({
        first: response.data?.length,
        channel: "forge-au",
        filter: {
          ids: response.data,
          isPublished: true,
          productTypeNames: ["Non-prescription"],
        },
      });
      setUpsellProductResponse(upsellProducts?.customProducts?.edges);
    } catch (error) {
      console.error("Error fetching addon products:", error);
    }
  }, [id]);

  // const getLineID = () => {
  //   const result = basketInfo.find(
  //     (item) => item.variant.id === finalSelectedId
  //   );
  //   if (result?.id === undefined) {
  //     return basketInfo?.[0]?.id;
  //   }
  // };

  const DELETE_FROM_BASKET = gql`
    mutation forgeLineDelete($id: ID!, $variantIds: [ID!]) {
      forgeCheckoutLineDelete(id: $id, variantIds: $variantIds) {
        checkout {
          id
          lines {
            id
          }
        }
        errors {
          lines
          message
        }
      }
    }
  `;

  const [deleteFromBasket, { loading: delete_loading }] =
    useMutation(DELETE_FROM_BASKET);

  const continueDeleteFunction = useCallback(async () => {
    if (basket_id) {
      const data = await deleteFromBasket({
        variables: {
          variantIds: basketInfo?.map((item) => item?.variant?.id),
          id: basket_id,
        },
      });
      if (data?.data?.forgeCheckoutLineDelete?.errors?.length) {
        toast.error(data?.data?.forgeCheckoutLineDelete?.errors[0]?.message);
      } else {
        logRemoveFromCart({ basketInfo });
        fetchBasketData();
      }
    }
  }, [basket_id, basketInfo, deleteFromBasket]);

  /**
   * useEffect Hook to fetch recommended and add-on products when the ID changes.
   *
   * - Triggers the `fetchRecommendedProducts` and `fetchAddOnProducts` functions
   *   whenever the `id` or their dependencies change.
   * - Ensures data for both recommended and add-on products is fetched only when
   *   a valid `id` is available.
   *
   * Dependencies:
   * - `id`: The ID used to fetch the recommended and add-on products.
   * - `fetchRecommendedProducts`: Function to fetch recommended products.
   * - `fetchAddOnProducts`: Function to fetch add-on products.
   */
  useEffect(() => {
    if (id) {
      fetchRecommendedProducts();
      fetchAddOnProducts();
    }
  }, [id, fetchRecommendedProducts, fetchAddOnProducts]);

  // const getFrequenciesForSelectedVariant = (
  //   variants: Variant[] | undefined
  // ) => {
  //   if (!variants || variants.length === 0) {
  //     return undefined;
  //   }
  //   const selectedVariant = variants.find(
  //     (item) => item.id === finalSelectedId
  //   );
  //   return selectedVariant?.subscriptions?.[0]?.frequencies;
  // };

  /**
   * Handles the selection of a treatment by fetching its product variants and updating the state.
   */
  const handleTreatmentSelection =
    //useCallback(
    async (id: string) => {
      const response = await getProductVariants(id);
      let strengthValues =
        response?.data?.customProducts?.edges[0]?.node?.variants;
      if (
        id === uniqueTreatmentId &&
        strengthOptions?.length > 0 &&
        user &&
        currentStep === 0
      ) {
        return;
      }
      setUniqueTreatmentId(id);
      /**
       * Extracts and optionally filters the list of product variants from the API response.
       * If `hideVariants` contains values, this function filters out any variants whose `id` is in the `hideVariants` array.
       */
      if (Array.isArray(strengthValues) && hideVariants.length > 0) {
        strengthValues = strengthValues.filter(
          (variant: Variant) => !hideVariants.includes(variant.id)
        );
      }

      // Filter variants based on subscription status and activeTab
      const filteredVariants =
        selectedOption === PurchaseType.SUBSCRIPTION
          ? strengthValues?.filter((variant: Variant) => {
              return (
                variant.subscriptions &&
                variant.subscriptions.length > 0 &&
                variant.subscriptions[0]?.subscriptionRetailAmount?.amount &&
                (subscriptionPlan && currentStep !== 0
                  ? variant.subscriptions.some(
                      (sub) => sub.subscription?.subscriptionType === activeTab
                    )
                  : true)
              );
            })
          : strengthValues;

      // Group variants by strength
      const strengthGroups: Record<string, Variant[]> =
        filteredVariants?.reduce(
          (acc: Record<string, Variant[]>, item: Variant) => {
            const strengthKey = item.strength + item.strengthMeasurementUnit;
            if (!acc[strengthKey]) {
              acc[strengthKey] = [];
            }
            acc[strengthKey].push(item);
            return acc;
          },
          {}
        ) || {};

      // Create options with quantity variants
      const options = Object?.entries(strengthGroups)?.map(
        ([strength, variants]: [string, Variant[]], index) => {
          // Find a subscription that matches the active tab (STEP_UP or MAINTENANCE)
          const getSubscriptionDetailsForPlan = (variant: Variant) => {
            if (
              selectedOption === PurchaseType.SUBSCRIPTION &&
              variant.subscriptions?.length
            ) {
              // Look for a subscription matching the active tab
              const matchingSubscription = variant.subscriptions.find(
                (sub) => sub.subscription?.subscriptionType === activeTab
              );
              // Fallback to the first subscription if no match (should ideally not happen if filtering is correct)
              return matchingSubscription || variant.subscriptions[0];
            }
            return null;
          };

          // Sort variants by quantity
          const sortedVariants = [...variants].sort((a, b) => a.qty - b.qty);

          const baseVariant = sortedVariants[0];
          const baseSubscription = getSubscriptionDetailsForPlan(baseVariant);

          // Create mapping from variant ID to subscription ID and frequencies
          const variantToSubscriptionMap: Record<string, string> = {};
          const quantityFrequenciesMap: Record<
            string,
            { id: string; displayValue: string }[] | undefined
          > = {};

          sortedVariants.forEach((variant) => {
            const variantSubscription = getSubscriptionDetailsForPlan(variant);
            if (variantSubscription) {
              variantToSubscriptionMap[variant.id] = variantSubscription.id;
              quantityFrequenciesMap[variant.id] =
                variantSubscription.frequencies;
            } else {
              // Handle case where a variant might not have a matching subscription (though filtering should prevent this)
              quantityFrequenciesMap[variant.id] = undefined;
            }
          });

          // Helper function to get the appropriate discounted (retail) price based on subscription status and activeTab
          const getDiscountedPrice = (
            variant: Variant,
            subscription: Variant["subscriptions"][0] | null
          ) => {
            if (selectedOption === PurchaseType.SUBSCRIPTION && subscription) {
              return subscription.subscriptionRetailAmount?.amount;
            } else {
              return variant.pricing.retailPrice.net.amount;
            }
          };

          // Helper function to get the appropriate (sale) price based on subscription status and activeTab
          const getPrice = (
            variant: Variant,
            subscription: Variant["subscriptions"][0] | null
          ) => {
            if (selectedOption === PurchaseType.SUBSCRIPTION && subscription) {
              // Use sale price if available, otherwise retail for the specific subscription
              return subscription.subscriptionSaleAmount?.amount
                ? subscription.subscriptionSaleAmount.amount
                : subscription.subscriptionRetailAmount?.amount;
            } else {
              // Use sale price if available, otherwise retail for one-time purchase
              return variant.pricing.salePrice.net.amount
                ? variant.pricing.salePrice.net.amount
                : variant.pricing.retailPrice.net.amount;
            }
          };

          // Determine price data for the base strength option
          const basePriceData =
            selectedOption === PurchaseType.SUBSCRIPTION && baseSubscription
              ? baseSubscription.subscriptionSaleAmount ||
                baseSubscription.subscriptionRetailAmount
              : baseVariant.pricing.salePrice.net ||
                baseVariant.pricing.retailPrice.net;

          const baseAmount = getPrice(baseVariant, baseSubscription);
          const baseDiscountedAmount = getDiscountedPrice(
            baseVariant,
            baseSubscription
          );
          const currency = basePriceData?.currency;

          return {
            id: baseVariant.id,
            label: strength,
            labelText: "Inject once per week",
            currency,
            amount: Number(baseAmount).toString(),
            price: `$${baseAmount}`,
            discountedPrice: `$${baseDiscountedAmount}`,
            isRecommended: false,
            subscriptionAvailable: false,
            multiOptionAvailable: true,
            moreInfoLink: "/more-info",
            groupName: "treatment",
            isChecked: false,
            hideMoreInfo: true,
            hidableText: true,
            stockStatus: baseVariant.stockStatus,
            key: index,
            quantityOptions: sortedVariants.map((variant) => {
              const variantSubscription =
                getSubscriptionDetailsForPlan(variant);
              const price = getPrice(variant, variantSubscription);
              const discountedPrice = getDiscountedPrice(
                variant,
                variantSubscription
              );
              return {
                id: variant.id,
                quantity: variant.qty,
                quantityMeasurementUnit: variant.qtyMeasurementUnit,
                packSize: variant.packSize,
                price: `$${price}`,
                discountedPrice: `$${discountedPrice}`,
                stockStatus: variant.stockStatus,
              };
            }),
            subscriptionId: baseSubscription?.id,
            variantSubscriptionMap: variantToSubscriptionMap,
            quantityFrequenciesMap,
          };
        }
      );
      const formattedOptions = options.map((option) => ({
        ...option,
        quantityOptions: option.quantityOptions?.map((q) => ({
          ...q,
          quantity: String(q.quantity),
        })),
      }));
      setStrengthOptions(formattedOptions);
      setSelectedTreatment(id);
      setSelectedTreatmentData({
        title: response?.data?.customProducts?.edges[0]?.node?.name || "",
        type:
          response?.data?.customProducts?.edges[0]?.node?.productType?.name ||
          "",
        conditions:
          response?.data?.customProducts?.edges[0]?.node?.conditions || [],
      });

      // Set default purchase option and subscription plan only if not already set
      const currentTreatment = productResponse?.find(
        (product) => product?.node?.id === id
      );
      if (
        currentTreatment?.node?.subscriptions &&
        currentTreatment.node.subscriptions.length > 0
      ) {
        // Set subscription as default purchase option if not already set
        if (!selectedOption) {
          setSelectedOption(PurchaseType.SUBSCRIPTION);
        }

        // Only set default subscription plan if no plan is currently selected
        if (!activeTab) {
          // Check available subscription types
          const hasStepUp = currentTreatment.node.subscriptions.some(
            (sub) => sub.subscriptionType === "STEP_UP"
          );
          const hasMaintenance = currentTreatment.node.subscriptions.some(
            (sub) => sub.subscriptionType === "MAINTENANCE"
          );

          // Set default subscription plan
          if (hasStepUp) {
            setActiveTab("STEP_UP");
          } else if (hasMaintenance) {
            setActiveTab("MAINTENANCE");
          }
        }
      } else {
        // If no subscriptions available, set one-time purchase as default
        setSelectedOption(PurchaseType.ONE_TIME);
      }
    };
  // [selectedOption, activeTab, productResponse]
  // );
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);

  useEffect(() => {
    // Skip if required data isn't loaded yet
    if (!productResponse?.length || !searchParams || hasInitializedFromUrl) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    const productFromUrl = params.get("product");
    const frequencyFromUrl = params.get("frequency");
    const addonFromUrl = params.get("addon");
    const subscriptionPlanFromUrl = params.get("subscriptionPlan");
    setSubscriptionPlan(subscriptionPlanFromUrl);

    let highestStep = 0;

    const initializeFromUrl = async () => {
      if (productFromUrl) {
        const matchingProduct = productResponse.find(
          (product) =>
            product.node.name.toLowerCase() ===
            productFromUrl.toLowerCase().replace(/-/g, " ")
        );
        if (matchingProduct) {
          setSelectedTreatment(matchingProduct.node.id);
          await handleTreatmentSelection(matchingProduct.node.id);
          highestStep = Math.max(highestStep, 0);
        }
      }

      if (frequencyFromUrl) {
        setSelectedOption(
          frequencyFromUrl?.toUpperCase() === "ONE-TIME"
            ? PurchaseType.ONE_TIME
            : (frequencyFromUrl?.toUpperCase() as PurchaseType)
        );
        highestStep = Math.max(highestStep, 1);

        if (
          frequencyFromUrl.toUpperCase() === PurchaseType.SUBSCRIPTION &&
          subscriptionPlanFromUrl
        ) {
          setActiveTab(subscriptionPlanFromUrl.toUpperCase());
        }
      }

      if (addonFromUrl && upsellProductResponse?.length > 0) {
        const addonNames = addonFromUrl.split(",");
        const addonIds = addonNames
          .map((name) => {
            const matchingAddon = upsellProductResponse?.find((product) => {
              return (
                product?.node?.name?.toLowerCase() ===
                name?.toLowerCase()?.replace(/-/g, " ")
              );
            });
            return matchingAddon?.node?.id;
          })
          ?.filter(Boolean) as string[];

        setSelectedAddonProducts(addonIds);
        highestStep = Math.max(highestStep, 3);
      }

      setCurrentStep((prevStep) => Math.max(prevStep ?? 0, highestStep));
      setHasInitializedFromUrl(true);
    };

    initializeFromUrl();
  }, [
    productResponse,
    searchParams,
    hasInitializedFromUrl,
    handleTreatmentSelection,
    upsellProductResponse,
  ]);

  // Second effect for strength and quantity selection
  useEffect(() => {
    // Skip if not ready for strength initialization
    if (!strengthOptions.length || !hasInitializedFromUrl || hasInitialized)
      return;

    const params = new URLSearchParams(searchParams?.toString());
    const strengthFromUrl = params.get("strength");
    const quantityFromUrl = params.get("quantity");

    let highestStep = 0;

    if (strengthFromUrl) {
      const matchingStrength = strengthOptions.find(
        (option) => option.label.toLowerCase() === strengthFromUrl.toLowerCase()
      );

      if (matchingStrength) {
        setSelectedVariant(matchingStrength.id);

        if (quantityFromUrl && matchingStrength.quantityOptions) {
          const matchingQuantity = matchingStrength.quantityOptions.find(
            (option) => {
              return (
                `${option.quantity}${option.quantityMeasurementUnit.toLowerCase()}` ===
                quantityFromUrl.toLowerCase()
              );
            }
          );

          if (matchingQuantity) {
            setFinalSelectedId(matchingQuantity.id);
            setButtonDisableState(matchingQuantity.stockStatus);

            // Set subscription ID when in subscription mode and coming from URL
            if (selectedOption === PurchaseType.SUBSCRIPTION) {
              // Set the subscription ID from the matching strength option
              setSelectedSubscriptionId(matchingStrength.subscriptionId || "");

              // Set frequency ID if frequencies are available
              const initialFrequencies =
                matchingStrength.quantityFrequenciesMap?.[matchingQuantity.id];
              if (initialFrequencies && initialFrequencies.length > 0) {
                setSelectedFrequencyId(initialFrequencies[0].id);
              }
            }
          }
        } else if (matchingStrength.quantityOptions?.length) {
          // Set first quantity option as default
          const defaultQuantityId = matchingStrength.quantityOptions[0].id;
          setFinalSelectedId(defaultQuantityId);
          setButtonDisableState(
            matchingStrength.quantityOptions[0].stockStatus
          );

          // Set subscription ID when in subscription mode and coming from URL
          if (selectedOption === PurchaseType.SUBSCRIPTION) {
            // Set the subscription ID from the matching strength option
            setSelectedSubscriptionId(matchingStrength.subscriptionId || "");

            // Set frequency ID if frequencies are available
            const initialFrequencies =
              matchingStrength.quantityFrequenciesMap?.[defaultQuantityId];
            if (initialFrequencies && initialFrequencies.length > 0) {
              setSelectedFrequencyId(initialFrequencies[0].id);
            }
          }
        }

        highestStep = Math.max(highestStep, 2);
      }
    }

    setCurrentStep((prevStep) => Math.max(prevStep ?? 0, highestStep));
    setHasInitialized(true);
  }, [
    strengthOptions,
    searchParams,
    hasInitializedFromUrl,
    hasInitialized,
    selectedOption,
  ]);

  const isDisabled = () => {
    const variant = strengthOptions?.find(
      (item) => item.id === selectedVariant
    );
    if (variant?.quantityOptions && variant?.quantityOptions?.length > 0) {
      return variant?.quantityOptions?.find(
        (item) => item?.id === finalSelectedId
      )?.stockStatus;
    }
  };

  const handleVariantSelection = async (id: string, variant_id: string) => {
    setFinalSelectedId(variant_id);
    setSelectedVariant(id);
    // Find the selected variant and its quantity option
    const selectedStrengthOption = strengthOptions.find(
      (option) => option.id === id
    );
    const selectedQuantityOption =
      selectedStrengthOption?.quantityOptions?.find(
        (option) => option.id === variant_id
      );

    // Set default frequency if subscription mode is active
    if (selectedOption === PurchaseType.SUBSCRIPTION) {
      // Try to get the first frequency if available
      // const frequencies = selectedStrengthOption?.frequencies; // Old way
      // Use quantity-specific frequencies
      const currentFrequencies =
        selectedStrengthOption?.quantityFrequenciesMap?.[variant_id];
      if (currentFrequencies && currentFrequencies.length > 0) {
        setSelectedFrequencyId(currentFrequencies[0].id);
      } else {
        setSelectedFrequencyId("");
      }

      // Use variant-specific subscription ID from mapping if available
      if (selectedStrengthOption?.variantSubscriptionMap?.[variant_id]) {
        setSelectedSubscriptionId(
          selectedStrengthOption.variantSubscriptionMap[variant_id]
        );
      } else if (selectedStrengthOption?.subscriptionId) {
        setSelectedSubscriptionId(selectedStrengthOption.subscriptionId);
      } else {
        setSelectedSubscriptionId("");
      }
    } else {
      setSelectedFrequencyId("");
      setSelectedSubscriptionId("");
    }

    // Update URL params
    const params = new URLSearchParams(searchParams?.toString());
    if (selectedStrengthOption) {
      params.set("strength", `${selectedStrengthOption.label}`);
      if (selectedQuantityOption) {
        params.set(
          "quantity",
          `${selectedQuantityOption.quantity}${selectedQuantityOption.quantityMeasurementUnit}`
        );
      }
      // Add deliveryEvery param if in subscription mode and frequency is selected
      if (
        selectedOption === PurchaseType.SUBSCRIPTION &&
        selectedStrengthOption &&
        selectedFrequencyId
      ) {
        const freqList =
          selectedStrengthOption.quantityFrequenciesMap?.[variant_id];
        const freqObj = freqList?.find((f) => f.id === selectedFrequencyId);
        if (freqObj) {
          params.set("deliveryEvery", freqObj.displayValue);
        }
      }
    }

    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleNextStep = () => {
    setActiveStep((prevStep) => prevStep);
    setShowQuestions(false);
    setIsPreviewLastQuestion(false);

    // Prevent moving forward if required selections are missing
    if (
      (currentStep === 0 && !selectedTreatment) ||
      (currentStep === 1 && !selectedOption) ||
      (currentStep === 2 && !selectedVariant) ||
      (currentStep === 2 &&
        selectedOption === PurchaseType.SUBSCRIPTION &&
        !selectedFrequencyId)
    ) {
      return;
    }

    if (currentStep === 0) {
      const matchedIndex = (productResponse || []).findIndex(
        (d) => d?.node?.id === selectedTreatment
      );

      const matchedProduct =
        matchedIndex !== -1 ? [productResponse[matchedIndex]] : [];

      logSelectItem({
        products: matchedProduct,
        index: matchedIndex,
      });

      // Update URL params for treatment selection only when continuing to next step
      const params = new URLSearchParams(searchParams?.toString());
      if (currentTreatment) {
        params.set("product", currentTreatment.node.name.toLowerCase());
      }
      router.push(`?${params.toString()}`, { scroll: false });
    }

    // Skip step 1 if the selected treatment has no subscription options
    if (
      currentStep === 0 &&
      selectedTreatment &&
      currentTreatment?.node?.subscriptions?.length === 0
    ) {
      setSelectedOption(PurchaseType.ONE_TIME);

      // Update URL params for treatment selection and one-time purchase
      const params = new URLSearchParams(searchParams?.toString());
      if (currentTreatment) {
        params.set("product", currentTreatment.node.name.toLowerCase());
        params.set("frequency", PurchaseType.ONE_TIME);
      }
      router.push(`?${params.toString()}`, { scroll: false });

      setCurrentStep((currentStep ? currentStep : 0) + 2);
      return;
    }

    // For step 1 (frequency selection), update URL params
    if (currentStep === 1 && selectedOption) {
      const params = new URLSearchParams(searchParams?.toString());
      params.set("frequency", selectedOption);

      // Add subscriptionPlan parameter only when subscription is selected
      if (selectedOption === PurchaseType.SUBSCRIPTION) {
        params.set("subscriptionPlan", activeTab);
        setUniqueTreatmentId("");
        handleTreatmentSelection(selectedTreatment as string);
      } else {
        params.delete("subscriptionPlan");
      }

      router.push(`?${params.toString()}`, { scroll: false });
    }

    // For step 2 (strength/variant selection), update URL params
    if (currentStep === 2 && currentVariant) {
      const params = new URLSearchParams(searchParams?.toString());
      params.set("strength", currentVariant.label);

      // Add quantity parameter if a specific quantity is selected
      const selectedQuantity = currentVariant.quantityOptions?.find(
        (option) => option.id === finalSelectedId
      );
      if (selectedQuantity) {
        params.set(
          "quantity",
          `${selectedQuantity.quantity}${selectedQuantity.quantityMeasurementUnit}`
        );
      }
      // Add deliveryEvery param if in subscription mode and frequency is selected
      if (
        selectedOption === PurchaseType.SUBSCRIPTION &&
        selectedFrequencyId &&
        currentVariant
      ) {
        const freqList =
          currentVariant.quantityFrequenciesMap?.[finalSelectedId];
        const freqObj = freqList?.find((f) => f.id === selectedFrequencyId);
        if (freqObj) {
          params.set("deliveryEvery", freqObj.displayValue);
        }
      }

      router.push(`?${params.toString()}`, { scroll: false });
    }

    // For step 3 (add-ons), update URL params
    if (currentStep === 3 && currentUpsellProducts?.length) {
      const params = new URLSearchParams(searchParams?.toString());
      const addonNames = currentUpsellProducts
        ?.map((product) => product.node.name)
        .join(",");
      params.set("addon", addonNames);

      router.push(`?${params.toString()}`, { scroll: false });
    }

    setCurrentStep((currentStep ? currentStep : 0) + 1);
  };
  const currentTreatment = React.useMemo(() => {
    return productResponse?.find((product) => {
      return product?.node?.id === selectedTreatment;
    });
  }, [productResponse, selectedTreatment]);

  const currentVariant = React.useMemo(() => {
    return strengthOptions?.find((item) => item.id === selectedVariant);
  }, [strengthOptions, selectedVariant]);

  const currentUpsellProducts = React.useMemo(() => {
    return upsellProductResponse?.filter((product) =>
      selectedAddonProducts?.includes(product?.node?.id)
    );
  }, [upsellProductResponse, selectedAddonProducts]);

  const GET_CUSTOM_ME = gql`
    query GetCustomMe {
      customMe {
        id
        email
        checkouts(first: 1) {
          edges {
            node {
              id
            }
          }
        }
      }
    }
  `;

  const { data } = useQuery(GET_CUSTOM_ME, {
    context: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    skip: !token,
  });

  useEffect(() => {
    if (data) {
      // handleSetCookie({
      //   name: "basket_id",
      //   value: data?.customMe?.checkouts?.edges[0]?.node?.id,
      // });
      setBasket_id(data?.customMe?.checkouts?.edges?.[0]?.node?.id);
    }
  }, [data]);

  const doLogAddToCartEvent = async (params?: {
    basket?: CustomCheckoutBasket | null;
  }) => {
    const { basket = null } = params || {};
    const variantSelected = strengthOptions.find(
      (d) => d.id === finalSelectedId
    );
    const selectedProduct = (productResponse || [])?.find(
      (d) => d?.node?.id === selectedTreatment
    );

    const dataAvailableIds = Object.keys(addOnDetails);

    const selectedProductIds = (upsellProductResponse || [])
      .map((d) => d?.node?.id)
      .filter((d) => selectedAddonProducts.includes(d));

    const fetchDetailsIds = selectedProductIds.filter(
      (d) => !dataAvailableIds.includes(d)
    );

    const fetchDetailsResponse: ProductVariantsResponse[] = await Promise.all(
      fetchDetailsIds.map((d) =>
        getProductVariants(d, { filterPrescriptions: false })
      )
    );

    const fetchDetailsMapped: AddOnDetails = {};

    fetchDetailsResponse.forEach((d) => {
      const productId = d.data.customProducts.edges[0].node.id;
      fetchDetailsMapped[productId] = d;
    });

    const allAddOnDetails: AddOnDetails = {
      ...addOnDetails,
      ...fetchDetailsMapped,
    };

    setAddOnDetails((prev) => {
      return {
        ...prev,
        ...fetchDetailsMapped,
      };
    });

    const upSellProducts: ProductVariantsResponseNode[] = [];

    selectedAddonProducts.forEach((productId) => {
      if (allAddOnDetails[productId]) {
        upSellProducts.push(
          allAddOnDetails[productId].data.customProducts.edges[0].node
        );
      }
    });

    logAddToCart({
      basket,
      product: {
        conditions: selectedTreatmentData?.conditions || [],
        currency: variantSelected?.currency || "",
        name: selectedTreatmentData?.title || "",
        price:
          Number(variantSelected?.amount) ||
          Number(variantSelected?.price) ||
          0,
        type: selectedTreatmentData?.type || "",
        variantId: finalSelectedId,
        globalProductId: selectedProduct?.node?.globalProductId || "",
        globalVariantId:
          selectedProduct?.node?.defaultVariant.globalVariantId || "",
      },
      upSellProducts,
      purchaseType: selectedOption,
      selectedFrequencyId,
      selectedProduct,
      subscriptionPlan: activeTab,
      variantSelected,
    });
  };

  const handleCheckout = async () => {
    setBasketButtonDisabled(true);
    try {
      // Prepare lines for the mutation variables
      const mainLine = {
        quantity: 1,
        assessmentFormId: assessmentId,
        assessmentSubmissionId: treatmentsId,
        variantId: finalSelectedId,
        purchaseType: selectedOption || PurchaseType.ONE_TIME,
        ...(selectedOption === PurchaseType.SUBSCRIPTION && {
          subscriptionVariantId: selectedSubscriptionId,
          subscriptionFrequencyId: selectedFrequencyId,
        }),
      };

      const addonLines = (currentUpsellProducts || []).map((item) => ({
        quantity: 1,
        assessmentFormId: assessmentId,
        assessmentSubmissionId: treatmentsId,
        variantId: item?.node?.defaultVariant?.id,
        purchaseType: selectedOption || PurchaseType.ONE_TIME,
      }));

      const lines = [mainLine, ...addonLines];

      if (!basket_id) {
        // Use variables for CREATE_BASKET
        const { data } = await createBasket({
          variables: {
            lines,
            email: user?.user_email || "test@yopmail.com",
            channel: "forge-au",
          },
        });
        if (data?.customCheckoutCreate?.errors?.length) {
          toast.error(data?.customCheckoutCreate?.errors[0]?.message);
          setBasketButtonDisabled(false);
        } else {
          await handleSetCookie({
            name: "basket_id",
            value: data?.customCheckoutCreate?.checkout?.id,
          });
          const basket = await fetchBasket(
            data?.customCheckoutCreate?.checkout?.id
          );
          setBasketInfo(basket?.data?.customCheckout?.lines);
          doLogAddToCartEvent({
            basket,
          });
          setTimeout(() => {
            window.location.href = process.env.NEXT_PUBLIC_BASKET_URL!;
          }, 500);
        }
      } else {
        if (basketInfo?.length > 0) {
          await continueDeleteFunction();
        }
        // Use variables for ADD_TO_BASKET
        const { data } = await addToBasket({
          variables: {
            lines,
            id: basket_id,
          },
        });
        if (data?.customCheckoutLinesAdd?.errors?.length) {
          toast.error(data?.customCheckoutLinesAdd?.errors[0]?.message);
          setBasketButtonDisabled(false);
        } else {
          const basket = await fetchBasketData();
          doLogAddToCartEvent({
            basket,
          });
          setTimeout(() => {
            window.location.href = process.env.NEXT_PUBLIC_BASKET_URL!;
          }, 500);
        }
      }
    } catch (err) {
      console.error("Mutation Error:", err);
      setBasketButtonDisabled(false);
    }
  };

  // Refactored to use GraphQL variables
  const CREATE_BASKET = gql`
    mutation createBasket(
      $lines: [CustomCheckoutLineInput!]!
      $email: String!
      $channel: String!
    ) {
      customCheckoutCreate(
        input: { lines: $lines, email: $email, channel: $channel }
      ) {
        errors {
          message
          code
          field
        }
        checkout {
          id
          lines {
            id
            purchaseType
            subscriptionFrequency
            subscriptionName
            subscriptionPrice {
              amount
              currency
            }
            subscriptionTitrationStep
            subscriptionType
            totalPrice {
              net {
                amount
                currency
              }
            }
            variant {
              globalVariantId
              medicationName
              qty
              product {
                globalProductId
              }
            }
          }
          totalPrice {
            net {
              amount
              currency
            }
          }
        }
      }
    }
  `;

  // Refactored to use GraphQL variables
  const ADD_TO_BASKET = gql`
    mutation addToBasket($lines: [CustomCheckoutLineInput!]!, $id: ID!) {
      customCheckoutLinesAdd(lines: $lines, id: $id) {
        checkout {
          id
          quantity
          lines {
            id
            subscriptionFrequency
            subscriptionName
            subscriptionPrice {
              amount
              currency
            }
            subscriptionTitrationStep
            subscriptionType
            totalPrice {
              net {
                amount
                currency
              }
            }
          }
          totalPrice {
            net {
              amount
              currency
            }
          }
        }
        errors {
          message
          code
          field
          variants
          lines
          addressType
        }
      }
    }
  `;

  const [createBasket, { loading }] = useMutation(CREATE_BASKET, {
    context: {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  });
  const [addToBasket, { loading: addToBasketLoading }] = useMutation(
    ADD_TO_BASKET,
    {
      context: {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
    }
  );

  // Update the URL params effect to handle quantity
  // useEffect(() => {
  //   // We're removing the automatic URL parameter updates from this effect
  //   // The URL parameters will now only be updated when handleNextStep is called
  // }, [
  //   currentTreatment,
  //   currentVariant,
  //   selectedOption,
  //   currentUpsellProducts,
  //   finalSelectedId,
  //   activeTab,
  //   router,
  //   searchParams,
  // ]);

  const fetchBasketData = async () => {
    if (!basket_id) return null;

    const basket = await fetchBasket(basket_id);
    setBasketInfo(basket?.data?.customCheckout?.lines);
    return basket;
  };

  useEffect(() => {
    fetchBasketData();
  }, [basket_id]);

  // Add a new useEffect to update strength options when selectedOption changes
  useEffect(() => {
    if (selectedTreatment) {
      handleTreatmentSelection(selectedTreatment);
    }
  }, [selectedOption, selectedTreatment, activeTab, productResponse]);

  // Add a new useEffect to update selectedSubscriptionId when activeTab changes
  useEffect(() => {
    // Only proceed if we're in subscription mode and have a selected variant
    if (
      selectedOption === PurchaseType.SUBSCRIPTION &&
      selectedVariant &&
      strengthOptions.length > 0
    ) {
      const selectedStrengthOption = strengthOptions.find(
        (option) => option.id === selectedVariant
      );

      if (selectedStrengthOption) {
        // Update subscription ID based on the new activeTab
        // The subscription ID will already be correct for the activeTab because it was set in handleTreatmentSelection
        setSelectedSubscriptionId(selectedStrengthOption.subscriptionId || "");
      }
    }
  }, [activeTab, selectedOption, selectedVariant, strengthOptions]);

  // Update the tab selection handler
  const handleTabChange = (tabValue: string) => {
    // Check if the requested tab type exists in the subscriptions
    const tabExists = currentTreatment?.node?.subscriptions?.some(
      (item) => item?.subscriptionType === tabValue
    );

    if (tabExists) {
      // First update the active tab
      setActiveTab(tabValue);

      // Update URL with the new tab value
      const params = new URLSearchParams(searchParams?.toString());
      params.set("subscriptionPlan", tabValue);
      router.push(`?${params.toString()}`, { scroll: false });

      // Update the selected subscription ID if needed
      if (selectedVariant && strengthOptions.length > 0) {
        const selectedStrengthOption = strengthOptions.find(
          (option) => option.id === selectedVariant
        );

        if (selectedStrengthOption) {
          // Find the matching subscription for the selected variant
          const matchingSubscription = selectedStrengthOption.subscriptionId;
          if (matchingSubscription) {
            setSelectedSubscriptionId(matchingSubscription);
          }
        }
      }
    } else {
      // If the requested tab doesn't exist, find a fallback tab
      const availableTypes =
        currentTreatment?.node?.subscriptions
          ?.map((item) => item?.subscriptionType)
          .filter(Boolean) || [];

      if (availableTypes.length > 0) {
        setActiveTab(availableTypes[0]);

        const params = new URLSearchParams(searchParams?.toString());
        params.set("subscriptionPlan", availableTypes[0]);
        router.push(`?${params.toString()}`, { scroll: false });
      }
    }
  };

  const getVariantPrice = (option: ProductVariant) => {
    if (selectedVariant === option.id) {
      if (
        !["$0", "0", "0.00", "$0.00", null, undefined, ""].includes(
          option.price
        )
      ) {
        return `${option.price}`;
      } else {
        return `${option.discountedPrice}`;
      }
    } else {
      if (
        !["$0", "0", "0.00", "$0.00", null, undefined, ""].includes(
          option.price
        )
      ) {
        return `From ${option.price}`;
      } else {
        return `From ${option.discountedPrice}`;
      }
    }
  };

  // Effect to validate and update activeTab when currentTreatment changes
  useEffect(() => {
    if (!currentTreatment || !currentTreatment.node.subscriptions?.length)
      return;

    // Check if the current activeTab is valid for this treatment
    const activeTabExists = currentTreatment.node.subscriptions.some(
      (item) => item.subscriptionType === activeTab
    );

    if (!activeTabExists) {
      // If not valid, set to the first available subscription type
      const firstAvailableType =
        currentTreatment.node.subscriptions[0]?.subscriptionType;
      if (firstAvailableType) {
        setActiveTab(firstAvailableType);

        // Update URL if on subscription step
        if (currentStep === 1 && selectedOption === PurchaseType.SUBSCRIPTION) {
          const params = new URLSearchParams(searchParams?.toString());
          params.set("subscriptionPlan", firstAvailableType);
          router.push(`?${params.toString()}`, { scroll: false });
        }
      }
    }
  }, [
    currentTreatment,
    activeTab,
    currentStep,
    selectedOption,
    searchParams,
    router,
  ]);

  // Function to find the minimum price for a given subscription type
  const getMinSubscriptionPrice = (type: string) => {
    const subscriptionsOfType = currentTreatment?.node?.subscriptions?.filter(
      (sub) =>
        sub.subscriptionType === type && sub.subscriptionStatus === "ENABLED"
    );

    if (!subscriptionsOfType || subscriptionsOfType.length === 0) {
      return null;
    }

    let minPrice: number | null = null;

    subscriptionsOfType.forEach((sub) => {
      const price = sub.fromSalePrice?.amount ?? sub.fromRetailPrice?.amount;
      if (price !== undefined && price !== null) {
        const numericPrice = Number(price);
        if (!isNaN(numericPrice)) {
          if (minPrice === null || numericPrice < minPrice) {
            minPrice = numericPrice;
          }
        }
      }
    });

    return minPrice;
  };

  // Calculate min prices for each plan
  const minStepUpPrice = getMinSubscriptionPrice("STEP_UP");
  const minMaintenancePrice = getMinSubscriptionPrice("MAINTENANCE");

  // Determine the price to display based on the active tab
  const [activeSubscriptionPrice, setActiveSubscriptionPrice] = useState<
    number | null
  >(activeTab === "STEP_UP" ? minStepUpPrice : minMaintenancePrice);

  useEffect(() => {
    setActiveSubscriptionPrice(
      activeTab === "STEP_UP" ? minStepUpPrice : minMaintenancePrice
    );
  }, [activeTab, minStepUpPrice, minMaintenancePrice]);

  if (loadingProducts) {
    return <SkeletonTreatmentPageLoader />;
  }

  return (
    <>
      {productResponse && productResponse?.length > 0 ? (
        <div className="bg-forge-grey-50 rounded-xl sm:h-[calc(100vh-8px)] overflow-auto no-scrollbar">
          <div className="self-baseline md:py-5 py-3 px-4 md:px-10 flex flex-col md:flex-row items-center border-b border-b-[rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between w-full">
              <div className="flex-shrink-0">
                <button
                  onClick={() => {
                    window.location.href = process.env.NEXT_PUBLIC_URL!;
                  }}
                >
                  <Logo className="md:w-[130px] w-fit cursor-pointer" />
                </button>
              </div>
              <div className="hidden md:flex flex-1 justify-center max-w-[520px]">
                <HeaderStepper
                  activeStep={activeStep}
                  steps={progressBarItems}
                  sections={sections}
                  currentQuestionIndex={currentQuestionIndex + 1}
                  showQuestion={showQuestions}
                  isSecondLastQuestionInLastSection={
                    isSecondLastQuestionInLastSection
                  }
                  isPreviewLastQuestion={isPreviewLastQuestion}
                />
              </div>

              {/* Help and Login */}
              <div className="flex items-center gap-3 flex-shrink-0">
                {/* Help icon */}
                <div
                  className="inline-flex items-center cursor-pointer bg-forge-dark-grey-50 py-1 px-3 gap-1 duration-150 ease-out hover:bg-forge-dark-grey-100 focus:bg-forge-dark-grey-50 rounded-full"
                  aria-label="Help"
                >
                  <Help aria-hidden="true" />
                  <span className="text-forge-dark-grey-600 items-center text-font-size-sm font-medium block leading-none">
                    Help
                  </span>
                </div>

                {/* Log in or user icon */}
                <div
                  className="inline-flex items-center cursor-pointer bg-forge-grey-50 md:py-1 py-2 px-4 gap-[6px] rounded-full"
                  aria-label="Log in"
                >
                  {token ? (
                    <>
                      <Account
                        className="w-[16.4px] h-[19px]"
                        aria-hidden="true"
                      />
                      <div className="hidden md:flex items-center text-forge-grey-600 font-medium md:text-font-size-2xl text-font-size-2xl gap-3">
                        {user?.first_name ?? ""}
                      </div>
                    </>
                  ) : (
                    <Link href={`${process.env.NEXT_PUBLIC_URL}/login`}>
                      <div className="flex items-center space-x-2">
                        <Account
                          className="w-[16.4px] h-[19px]"
                          aria-hidden="true"
                        />
                        <span className="text-forge-dark-grey-900 text-font-size-base font-normal hidden md:block">
                          Log in
                        </span>
                      </div>
                    </Link>
                  )}
                </div>
              </div>
            </div>
            <div className="block md:hidden w-full">
              <HeaderStepper
                activeStep={activeStep}
                steps={progressBarItems}
                sections={sections}
                currentQuestionIndex={currentQuestionIndex + 1}
                showQuestion={showQuestions}
                isSecondLastQuestionInLastSection={
                  isSecondLastQuestionInLastSection
                }
                isPreviewLastQuestion={isPreviewLastQuestion}
              />
            </div>
          </div>
          {currentStep !== null && <AnnouncementBar />}
          {/* <div className="flex flex-col gap-20 py-8 md:py-16 px-0 md:px-10 md:max-w-[1200px] m-auto"> */}
          <div className="flex flex-col items-center w-full font-text-font-family gap-20 py-8 md:py-16 px-0 md:px-10 bg-primary-red-50">
            <main className="w-full overflow-auto no-scrollbar h-full">
              {/* treatment */}
              {currentStep === 0 && (
                <>
                  <div className="flex items-center justify-center text-forge-dark-grey-900 font-normal text-font-size-xxl md:text-font-size-4xl gap-3 leading-normal text-center">
                    Your treatment options
                  </div>
                  <div className="max-w-[760px] m-auto md:px-10 px-0 mb-16">
                    <div className="mb-6 md:mb-16 pt-2 px-4 md:px-0">
                      <p className="text-font-size-sm md:text-font-size-base text-forge-dark-grey-700 font-normal text-center">
                        You've met our initial eligibility criteria and can now
                        select from the available treatment options below. Your
                        selection will not be confirmed until our prescribing
                        team have fully reviewed your assessment and agreed
                        you're clinically eligible for treatment.
                      </p>
                    </div>

                    <div className="md:rounded-xl rounded-none md:shadow-shadow-new-card px-4 py-8 md:p-10 bg-pure-white sm:border sm:border-forge-dark-grey-200">
                      <div className="rounded-lg">
                        <h2 className="text-font-size-xl md:text-font-size-xxl font-normal text-forge-grey-900 mb-8 text-center tracking-tight">
                          Select a preferred treatment
                        </h2>

                        {productResponse
                          ?.slice(0, visibleCount)
                          .map((option) => {
                            // Calculate the default price and the subscription price if available
                            const defaultPrice =
                              option?.node?.defaultVariant?.pricing?.salePrice
                                ?.net?.amount &&
                              Number(
                                option?.node?.defaultVariant?.pricing?.salePrice
                                  ?.net?.amount
                              ) !== 0
                                ? option?.node?.defaultVariant?.pricing
                                    ?.salePrice?.net?.amount
                                : option?.node?.defaultVariant?.pricing
                                    ?.retailPrice?.net?.amount;

                            const hasSubscription =
                              !!option?.node?.subscriptions?.[0]
                                ?.subscriptionStatus;
                            const subscriptionPrice = hasSubscription
                              ? option?.node?.subscriptions?.[0]?.fromSalePrice
                                  ?.amount ||
                                option?.node?.subscriptions?.[0]
                                  ?.fromRetailPrice?.amount
                              : null;

                            // Get the final price: the lowest between subscription and default price
                            const finalPrice =
                              hasSubscription &&
                              subscriptionPrice &&
                              Number(subscriptionPrice) < Number(defaultPrice)
                                ? subscriptionPrice
                                : defaultPrice;
                            const currency =
                              option?.node?.defaultVariant?.pricing?.salePrice
                                ?.net?.currency ||
                              option?.node?.defaultVariant?.pricing?.retailPrice
                                ?.net?.currency;

                            return (
                              <TreatmentOption
                                key={`${option?.node?.id}-${selectedTreatment === option?.node?.id}`}
                                id={option?.node?.id}
                                label={option?.node?.name}
                                groupName={"customProducts"}
                                labelText={option?.node?.directionForUse}
                                {...(option?.node?.defaultVariant?.pricing
                                  ?.salePrice?.net?.amount &&
                                  Number(
                                    option?.node?.defaultVariant?.pricing
                                      ?.salePrice?.net?.amount
                                  ) !== 0 && {
                                    discountedPrice: `$${option?.node?.defaultVariant?.pricing?.retailPrice?.net?.amount}`,
                                  })}
                                price={`From ${formatCurrency(finalPrice, currency)}`}
                                mediaUrl={option?.node?.media?.[0]?.url}
                                subscriptionAvailable={
                                  !!option?.node?.subscriptions?.[0]
                                    ?.subscriptionStatus
                                }
                                handleTreatmentSelection={
                                  handleTreatmentSelection
                                }
                                isChecked={
                                  selectedTreatment === option?.node?.id
                                }
                                setFinalSelectedId={setFinalSelectedId}
                                option={option as unknown as ProductOption}
                                hidableText={false}
                              />
                            );
                          })}

                        {productResponse?.length > visibleCount && (
                          <div className="text-center py-8">
                            <button
                              className="bg-transparent outline-none text-forge-grey-600 font-medium text-font-size-sm md:text-font-size-base underline"
                              onClick={handleShowMore}
                            >
                              Show more treatments
                            </button>
                          </div>
                        )}
                        {/* Addon */}
                        <Button
                          size="large"
                          variant="primary"
                          type="button"
                          name="continue"
                          className={`w-full !rounded-full bg-primary-red-600 text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 h-14 mt-8`}
                          bgColor="bg-primary-red-600"
                          hoverClass="hover:transition-opacity hover:bg-primary-red-700"
                          focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
                          onClick={handleNextStep}
                          disabled={strengthOptions?.length === 0}
                        >
                          Continue
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* frequency */}
              {currentStep === 1 && (
                <div>
                  <div className="max-w-[760px] m-auto md:px-10 px-0">
                    <div className="max-w-[90%] w-full md:mx-auto px-4">
                      <div className="flex items-center justify-center text-forge-dark-grey-900 font-normal text-font-size-xxl md:text-font-size-4xl gap-3 leading-normal text-center mb-5">
                        Select your purchase option
                      </div>

                      <div className="mb-8 md:mb-10">
                        <p className="text-font-size-sm md:text-font-size-base text-forge-dark-grey-700 font-normal text-center">
                          Order in a way that works for you. We offer flexible
                          subscription options to help save you time, alongside
                          our no-fuss one-time purchase option. Whichever you
                          choose, you're in safe hands.
                        </p>
                      </div>
                    </div>

                    <div className="border border-forge-dark-grey-200 p-5 mb-5 md:rounded-xl rounded-none bg-pure-white">
                      <div className="flex items-center justify-between w-full">
                        <div>
                          <h4 className="text-forge-dark-grey-700 font-normal text-font-size-sm-xs">
                            Selected treatment
                          </h4>
                          <h4 className="text-forge-dark-grey-900 font-medium text-font-size-base md:text-font-size-lg">
                            {currentTreatment?.node?.name}
                          </h4>
                        </div>
                        <Button
                          className="!bg-forge-grey-50 !rounded-full !text-forge-dark-grey-600 text-font-size-sm-xs md:!text-font-size-base h-auto"
                          onClick={() => {
                            setCurrentStep(0);
                            setUniqueTreatmentId("");
                          }}
                        >
                          Change
                        </Button>
                      </div>
                    </div>

                    <div className="mb-10 md:rounded-xl rounded-none shadow-shadow-new-card px-4 py-10 md:p-10 bg-pure-white sm:border sm:border-forge-grey-200">
                      <div className="rounded-lg">
                        <div>
                          <div className="">
                            {/* <p className="text-font-size-sm text-forge-grey-600 font-normal mb-4 flex gap-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="34"
                              height="24"
                              viewBox="0 0 34 24"
                              fill="none"
                            >
                              <rect
                                x="0.5"
                                y="0.5"
                                width="33"
                                height="23"
                                rx="3.5"
                                fill="#FEB4C7"
                              />
                              <rect
                                x="0.5"
                                y="0.5"
                                width="33"
                                height="23"
                                rx="3.5"
                                stroke="#EAECF0"
                              />
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M5.26922 15.3796H3.88574V9H5.26922V15.3796ZM8.72318 9H7.36971C7.36971 10.174 6.85968 11.2516 5.97043 11.9565L5.43421 12.3815L7.51189 15.3799H9.22015L7.3084 12.6209C8.2146 11.666 8.72318 10.3811 8.72318 9ZM10.9298 15.3779H9.6233V9.00122H10.9298V15.3779ZM14.8773 10.9669V11.2491C14.5247 10.9945 14.0992 10.845 13.6403 10.845C12.4257 10.845 11.441 11.887 11.441 13.1725C11.441 14.4579 12.4257 15.5 13.6403 15.5C14.0992 15.5 14.5247 15.3504 14.8773 15.096V15.3779H16.1252V10.9669H14.8773ZM14.8735 13.1725C14.8735 13.7993 14.3672 14.3074 13.7427 14.3074C13.1183 14.3074 12.612 13.7993 12.612 13.1725C12.612 12.5457 13.1183 12.0377 13.7427 12.0377C14.3672 12.0377 14.8735 12.5457 14.8735 13.1725ZM28.0424 11.2491V10.9669H29.2902V15.3779H28.0424V15.096C27.6898 15.3504 27.2643 15.5 26.8053 15.5C25.5907 15.5 24.606 14.4579 24.606 13.1725C24.606 11.887 25.5907 10.845 26.8053 10.845C27.2643 10.845 27.6898 10.9945 28.0424 11.2491ZM26.9078 14.3074C27.5323 14.3074 28.0385 13.7993 28.0385 13.1725C28.0385 12.5457 27.5323 12.0377 26.9078 12.0377C26.2833 12.0377 25.7771 12.5457 25.7771 13.1725C25.7771 13.7993 26.2833 14.3074 26.9078 14.3074ZM29.8318 14.6421C29.8318 14.1844 30.1824 13.8134 30.6149 13.8134C31.0473 13.8134 31.398 14.1844 31.398 14.6421C31.398 15.0998 31.0473 15.4709 30.6149 15.4709C30.1824 15.4709 29.8318 15.0998 29.8318 14.6421ZM22.3885 10.8482C21.89 10.8482 21.4183 11.012 21.1029 11.4639V10.9671H19.8604V15.3779H21.1181V13.0599C21.1181 12.3891 21.5432 12.0607 22.0549 12.0607C22.6033 12.0607 22.9186 12.4074 22.9186 13.0508V15.3779H24.165V12.5728C24.165 11.5463 23.3938 10.8482 22.3885 10.8482ZM18.0556 10.967V11.5415C18.3058 11.1969 18.7719 10.9672 19.2786 10.9672V12.2507L19.2717 12.2505L19.2638 12.2502C18.7701 12.2502 18.0585 12.6237 18.0585 13.3185V15.3779H16.778V10.967H18.0556Z"
                                fill="#17120F"
                              />
                            </svg>
                            <span>Buy now pay later available with Kana.</span>
                          </p> */}

                            <div className="">
                              {/* Subscribe and Save Option */}
                              {currentTreatment?.node?.subscriptions &&
                                currentTreatment?.node?.subscriptions?.length >
                                  0 && (
                                  <div
                                    className={`rounded-lg border ${
                                      selectedOption ===
                                      PurchaseType.SUBSCRIPTION
                                        ? "bg-primary-red-card-50 border-primary-red-600"
                                        : "bg-pure-white"
                                    }`}
                                    onClick={() =>
                                      setSelectedOption(
                                        PurchaseType.SUBSCRIPTION
                                      )
                                    }
                                  >
                                    <div
                                      className={`flex items-center justify-between p-4 rounded-lg cursor-pointer ${
                                        selectedOption ===
                                        PurchaseType.SUBSCRIPTION
                                          ? "border-b border-b-primary-red-600 rounded-bl-none rounded-br-none"
                                          : ""
                                      }`}
                                    >
                                      <div className="flex items-center">
                                        <input
                                          type="radio"
                                          name="subscription"
                                          checked={
                                            selectedOption ===
                                            PurchaseType.SUBSCRIPTION
                                          }
                                          onChange={() =>
                                            setSelectedOption(
                                              PurchaseType.SUBSCRIPTION
                                            )
                                          }
                                          className="flex shrink-0 self-stretch my-auto h-5 w-5 appearance-none bg-pure-white border border-forge-grey-400 checked:bg-pure-white checked:border-[5px] checked:border-primary-red-600 rounded-full duration-150 ease-out group-hover:border-primary-red-600 cursor-pointer peer mr-3"
                                        />
                                        <span className="text-font-size-base md:text-font-size-lg font-normal text-forge-dark-grey-900">
                                          Flexible subscription
                                        </span>
                                      </div>
                                      <div className="text-right flex items-center gap-1">
                                        {/* <p className="text-forge-grey-500 line-through text-sm">
                                           $199
                                        </p> */}
                                        <p className="text-font-size-lg font-normal text-forge-dark-grey-900">
                                          {typeof activeSubscriptionPrice ===
                                          "number"
                                            ? `From $${(activeSubscriptionPrice as number).toFixed(2)}`
                                            : currentTreatment?.node
                                                  ?.subscriptions?.length
                                              ? "Price unavailable"
                                              : "Not available"}
                                          {/* From $
                                          {currentTreatment?.node
                                            ?.subscriptions[0]?.fromSalePrice
                                            ?.amount
                                            ? currentTreatment?.node
                                                ?.subscriptions[0]
                                                ?.fromSalePrice?.amount
                                            : currentTreatment?.node
                                                ?.subscriptions[0]
                                                ?.fromRetailPrice?.amount}
                                           */}
                                        </p>
                                      </div>
                                    </div>

                                    {selectedOption ===
                                      PurchaseType.SUBSCRIPTION && (
                                      <div className="p-5 bg-pure-white rounded-lg rounded-tl-none rounded-tr-none border-t border-t-forge-grey-200">
                                        <div className="w-full">
                                          {/* Toggle Buttons */}
                                          <div className="flex bg-[#0000000D] rounded-full p-1 w-fit">
                                            {/* Only show Step-up plan tab if it exists */}
                                            {currentTreatment?.node?.subscriptions?.some(
                                              (item) =>
                                                item?.subscriptionType ===
                                                "STEP_UP"
                                            ) && (
                                              <Button
                                                className={`px-1 md:px-6 py-1 !text-font-size-sm-xs !font-normal !rounded-full transition ${
                                                  activeTab === "STEP_UP"
                                                    ? "!bg-primary-red-600 !text-pure-white shadow-shadow-sharp"
                                                    : "!text-forge-dark-grey-700 !bg-transparent"
                                                }`}
                                                onClick={() =>
                                                  handleTabChange("STEP_UP")
                                                }
                                              >
                                                Step-up plan
                                              </Button>
                                            )}
                                            {/* Only show Maintenance plan tab if it exists */}
                                            {currentTreatment?.node?.subscriptions?.some(
                                              (item) =>
                                                item?.subscriptionType ===
                                                "MAINTENANCE"
                                            ) && (
                                              <Button
                                                className={`px-1 md:px-10 py-2 text-font-size-sm-xs font-normal !rounded-full transition ${
                                                  activeTab === "MAINTENANCE"
                                                    ? "!bg-primary-red-600 !text-pure-white shadow-shadow-sharp"
                                                    : "!text-forge-dark-grey-700 !bg-transparent"
                                                }`}
                                                onClick={() =>
                                                  handleTabChange("MAINTENANCE")
                                                }
                                              >
                                                Maintenance plan
                                              </Button>
                                            )}
                                          </div>

                                          {/* Tab Content */}
                                          <div className="mt-4">
                                            {activeTab === "STEP_UP" ? (
                                              <>
                                                <div className="text-forge-dark-grey-700 text-font-size-base text-normal mb-4 mt-3">
                                                  {
                                                    currentTreatment?.node?.subscriptions?.find(
                                                      (item) => {
                                                        return (
                                                          item?.subscriptionType ===
                                                          "STEP_UP"
                                                        );
                                                      }
                                                    )?.overview
                                                  }
                                                </div>
                                                <ul className="text-font-size-base font-normal text-forge-dark-grey-700 space-y-1">
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "STEP_UP"
                                                      );
                                                    }
                                                  )?.usp1 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "STEP_UP"
                                                            );
                                                          }
                                                        )?.usp1
                                                      }
                                                    </li>
                                                  )}
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "STEP_UP"
                                                      );
                                                    }
                                                  )?.usp2 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "STEP_UP"
                                                            );
                                                          }
                                                        )?.usp2
                                                      }
                                                    </li>
                                                  )}
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "STEP_UP"
                                                      );
                                                    }
                                                  )?.usp3 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "STEP_UP"
                                                            );
                                                          }
                                                        )?.usp3
                                                      }
                                                    </li>
                                                  )}
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "STEP_UP"
                                                      );
                                                    }
                                                  )?.usp4 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "STEP_UP"
                                                            );
                                                          }
                                                        )?.usp4
                                                      }
                                                    </li>
                                                  )}
                                                </ul>
                                              </>
                                            ) : (
                                              <div className="text-forge-grey-700">
                                                <div className="text-forge-dark-grey-700 text-font-size-base text-normal mb-4 mt-3">
                                                  {
                                                    currentTreatment?.node?.subscriptions?.find(
                                                      (item) => {
                                                        return (
                                                          item?.subscriptionType ===
                                                          "MAINTENANCE"
                                                        );
                                                      }
                                                    )?.overview
                                                  }
                                                </div>
                                                <ul className="text-sm text-forge-grey-600 space-y-1">
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "MAINTENANCE"
                                                      );
                                                    }
                                                  )?.usp1 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "MAINTENANCE"
                                                            );
                                                          }
                                                        )?.usp1
                                                      }
                                                    </li>
                                                  )}
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "MAINTENANCE"
                                                      );
                                                    }
                                                  )?.usp2 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "MAINTENANCE"
                                                            );
                                                          }
                                                        )?.usp2
                                                      }
                                                    </li>
                                                  )}
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "MAINTENANCE"
                                                      );
                                                    }
                                                  )?.usp3 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "MAINTENANCE"
                                                            );
                                                          }
                                                        )?.usp3
                                                      }
                                                    </li>
                                                  )}
                                                  {currentTreatment?.node?.subscriptions?.find(
                                                    (item) => {
                                                      return (
                                                        item?.subscriptionType ===
                                                        "MAINTENANCE"
                                                      );
                                                    }
                                                  )?.usp4 && (
                                                    <li className="flex items-center">
                                                      <span className="mr-2">
                                                        <Verified className="h-4 w-4" />
                                                      </span>
                                                      {
                                                        currentTreatment?.node?.subscriptions?.find(
                                                          (item) => {
                                                            return (
                                                              item?.subscriptionType ===
                                                              "MAINTENANCE"
                                                            );
                                                          }
                                                        )?.usp4
                                                      }
                                                    </li>
                                                  )}
                                                </ul>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                              {/* One-time Option */}
                              <div
                                className={`mt-3 p-4 rounded-lg border ${
                                  selectedOption === PurchaseType.ONE_TIME
                                    ? "bg-primary-red-50 border-primary-red-600"
                                    : "bg-pure-white"
                                }`}
                                onClick={() =>
                                  setSelectedOption(PurchaseType.ONE_TIME)
                                }
                              >
                                <div className="flex items-center justify-between cursor-pointer">
                                  <div className="flex items-center">
                                    <input
                                      type="radio"
                                      name="subscription"
                                      checked={
                                        selectedOption === PurchaseType.ONE_TIME
                                      }
                                      onChange={() =>
                                        setSelectedOption(PurchaseType.ONE_TIME)
                                      }
                                      className="flex shrink-0 self-stretch my-auto h-5 w-[20px] appearance-none bg-pure-white border border-forge-grey-400 checked:bg-pure-white checked:border-[5px] checked:border-primary-red-600 rounded-full duration-150 ease-out group-hover:border-primary-red-600 cursor-pointer peer mr-3"
                                    />
                                    <span className="font-normal text-font-size-base text-forge-dark-grey-900">
                                      One-time purchase
                                    </span>
                                  </div>
                                  <p className="text-font-size-lg font-normal text-forge-dark-grey-900">
                                    From $
                                    {currentTreatment?.node?.defaultVariant
                                      ?.pricing?.salePrice?.net?.amount &&
                                    Number(
                                      currentTreatment?.node?.defaultVariant
                                        ?.pricing?.salePrice?.net?.amount
                                    ) !== 0
                                      ? `${
                                          currentTreatment?.node?.defaultVariant
                                            ?.pricing?.salePrice?.net?.amount
                                        }`
                                      : `${
                                          currentTreatment?.node?.defaultVariant
                                            ?.pricing?.retailPrice?.net?.amount
                                        }`}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="large"
                        variant="primary"
                        type="button"
                        name="continue"
                        className={`w-full !rounded-full bg-primary-red-600 text-shadow-md font-medium text-font-size-base px-10 py-2 focus:bg-primary-red-600 focus:shadow-shadow-primary-red hover:transition-opacity ease-out duration-150 hover:bg-primary-red-700 h-14 mt-8`}
                        bgColor="bg-primary-red-600"
                        hoverClass="hover:transition-opacity hover:bg-primary-red-700"
                        focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
                        onClick={handleNextStep}
                        disabled={!currentTreatment?.node?.defaultVariant}
                      >
                        Continue
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* strength */}
              {currentStep === 2 && (
                <div>
                  <div className="max-w-[760px] w-full m-auto md:px-10 px-0 dd">
                    <div className="px-4">
                      <div className="flex items-center justify-center text-forge-dark-grey-900 font-normal text-font-size-xxl md:text-font-size-4xl gap-3 leading-normal text-center mb-5">
                        Select your preferred strength & quantity
                      </div>
                      <p className="text-font-size-sm-xs md:text-font-size-base text-forge-dark-grey-700 font-normal text-center">
                        The options shown are those most suitable based on your
                        assessment answers and previous selections. You may only
                        see one option available.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 mt-8">
                      <div className="border border-forge-dark-grey-200 p-5 md:rounded-xl bg-pure-white">
                        <div className="flex items-center justify-between w-full">
                          <div>
                            <h5 className="text-forge-dark-grey-700 font-normal text-font-size-sm-xs">
                              Selected treatment
                            </h5>
                            <h4 className="text-forge-dark-grey-900 font-medium text-font-size-base md:text-font-size-lg">
                              {currentTreatment?.node?.name}
                            </h4>
                          </div>
                          <Button
                            className="!bg-forge-grey-100 !h-auto font-normal !text-font-size-base !rounded-full !text-forge-dark-grey-600"
                            onClick={() => {
                              setSelectedVariant(null);
                              setCurrentStep(0);
                              setUniqueTreatmentId("");
                            }}
                          >
                            Change
                          </Button>
                        </div>
                      </div>

                      <div className="border border-forge-dark-grey-200 p-5 md:rounded-xl bg-pure-white">
                        <div className="flex items-center justify-between w-full">
                          <div>
                            <h5 className="text-forge-dark-grey-700 font-normal text-font-size-sm-xs">
                              Selected purchase option
                            </h5>
                            <h4 className="text-forge-dark-grey-900 font-medium text-font-size-base md:text-font-size-lg">
                              {selectedOption === PurchaseType.SUBSCRIPTION ? (
                                <div className="flex items-center">
                                  Flexible subscription
                                  {activeTab && (
                                    <span className="ml-2 bg-[#FFECE8] text-primary-red-600 text-font-size-sm-xs font-normal px-3 py-1 rounded-full">
                                      {activeTab === "STEP_UP"
                                        ? "Step-up plan"
                                        : activeTab === "MAINTENANCE"
                                          ? "Maintenance plan"
                                          : ""}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                "One-time purchase"
                              )}
                            </h4>
                          </div>
                          <Button
                            className="!bg-forge-grey-100 !h-auto font-normal !text-font-size-base !rounded-full !text-forge-dark-grey-600"
                            onClick={() => {
                              setSelectedVariant(null);
                              setCurrentStep(1);
                              setUniqueTreatmentId("");
                            }}
                            disabled={
                              currentTreatment?.node?.subscriptions?.length ===
                              0
                            }
                          >
                            Change
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="mb-8 md:rounded-xl rounded-none md:shadow-shadow-new-card md:p-10 bg-pure-white sm:border sm:border-forge-grey-200 mt-8 px-4 py-8">
                      <div className="rounded-lg">
                        <div>
                          {strengthOptions.map((option: ProductVariant) => (
                            <TreatmentOption
                              mediaUrl={""}
                              {...{
                                ...option,
                                price: getVariantPrice(option),
                                // selectedVariant === option.id
                                //   ? `${option.discountedPrice}`
                                //   : `From ${option.discountedPrice}`,
                                //  Number(option.price) !== 0 ? `From ${option.price}`: `From ${option.discountedPrice}`,
                                stockStatus: option.stockStatus as
                                  | "available"
                                  | "running_low"
                                  | "out_of_stock"
                                  | undefined,
                                // frequencies: option.frequencies, // Remove this line
                                variantSubscriptionMap:
                                  option.variantSubscriptionMap,
                              }}
                              key={option?.id}
                              handleTreatmentSelection={handleVariantSelection}
                              isChecked={selectedVariant === option?.id}
                              multiOptionAvailable={
                                selectedVariant === option?.id
                              }
                              // selectedVariant={selectedVariant}
                              setFinalSelectedId={setFinalSelectedId}
                              finalSelectedId={finalSelectedId}
                              setButtonDisableState={setButtonDisableState}
                              wrapperClass={true}
                              selectedOption={selectedOption}
                              setSelectedFrequencyId={setSelectedFrequencyId}
                              selectedFrequencyId={selectedFrequencyId}
                              setSelectedSubscriptionId={
                                setSelectedSubscriptionId
                              }
                              selectedSubscriptionId={selectedSubscriptionId}
                              option={option as unknown as ProductOption}
                            />
                          ))}
                        </div>
                      </div>
                      {!upsellProductResponse?.length ? (
                        <Button
                          size="large"
                          variant="primary"
                          type="button"
                          name="continue"
                          className={`w-full !rounded-full bg-primary-red-600 text-shadow-md font-medium text-font-size-base px-10 py-2 focus:bg-primary-red-600 focus:shadow-shadow-primary-red hover:transition-opacity ease-out duration-150 hover:bg-primary-red-700 h-14 mt-3`}
                          bgColor="bg-primary-red-600"
                          hoverClass="hover:transition-opacity hover:bg-primary-red-700"
                          focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
                          onClick={handleCheckout}
                          isLoading={
                            delete_loading ?? addToBasketLoading ?? loading
                          }
                          disabled={!selectedVariant || basketButtonDisabled}
                        >
                          Continue to basket
                        </Button>
                      ) : (
                        <Button
                          size="large"
                          variant="primary"
                          type="button"
                          name="continue"
                          className={`w-full !rounded-full bg-primary-red-600 text-shadow-md font-medium text-font-size-base px-10 py-2 focus:bg-primary-red-600 focus:shadow-shadow-primary-red hover:transition-opacity ease-out duration-150 hover:bg-primary-red-700 h-14 mt-3`}
                          bgColor="bg-primary-red-600"
                          hoverClass="hover:transition-opacity hover:bg-primary-red-700"
                          focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
                          onClick={handleNextStep}
                          disabled={
                            isDisabled() === "out_of_stock" ||
                            buttonDisableState === "out_of_stock" ||
                            !selectedVariant
                          }
                        >
                          Continue
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* addon */}
              {currentStep === 3 && (
                <div className="max-w-[760px] m-auto md:px-10 px-0">
                  <div className="md:p-0 px-4 py-8">
                    <div className="flex flex-col items-center justify-center mb-10">
                      <div className="text-forge-grey-900 font-medium md:text-font-size-4xl text-font-size-3xl mb-3 leading-normal text-center">
                        Frequently bought together
                      </div>
                      <span className="text-center text-forge-grey-600 md:text-font-size-base text-font-size-sm font-normal">
                        Support your treatment with these popular add-ons. If
                        you've selected a subscription, add-ons will form part
                        of your subscription plan. Manage add-ons in your
                        account area at any time.
                      </span>
                    </div>
                    <div className="flex justify-start md:flex-row flex-col gap-5 md:items-start items-center flex-wrap">
                      {upsellProductResponse?.map((product) => (
                        <ImageTextBtnCard
                          key={product.node?.id}
                          productId={product.node?.id}
                          image={product.node?.media?.[0]?.url}
                          productName={product.node?.name}
                          tagline={product.node?.tagline}
                          benefits={[
                            product.node?.usp1,
                            product.node?.usp2,
                            product.node?.usp3,
                          ]}
                          variantId={product?.node?.defaultVariant.id || ""}
                          type={product?.node?.productType?.name || ""}
                          currency={
                            product.node?.defaultVariant?.pricing?.salePrice
                              ?.net?.currency
                              ? product.node?.defaultVariant?.pricing?.salePrice
                                  ?.net?.currency
                              : product.node?.defaultVariant?.pricing
                                  ?.retailPrice?.net?.currency
                          }
                          price={`$${product.node?.defaultVariant?.pricing?.salePrice?.net?.amount ? product.node?.defaultVariant?.pricing?.salePrice?.net?.amount : product.node?.defaultVariant?.pricing?.retailPrice?.net?.amount}`}
                          {...(product.node?.defaultVariant?.pricing?.salePrice
                            ?.net?.amount
                            ? {
                                originalPrice: `$${product.node?.defaultVariant?.pricing?.retailPrice?.net?.amount}`,
                              }
                            : {})}
                          onProductSelect={handleProductSelection}
                          isChecked={
                            !!selectedAddonProducts.find(
                              (id) => id === product.node?.id
                            )
                          }
                          basketInfoData={basketInfo}
                          currentUpsellProducts={currentUpsellProducts}
                          finalSelectedId={finalSelectedId}
                          fetchBasketData={fetchBasketData}
                          basket_id={basket_id}
                          activeTab={activeTab}
                          conditions={product.node.conditions}
                          productResponse={productResponse}
                          selectedFrequencyId={selectedFrequencyId}
                          selectedOption={selectedOption}
                          selectedTreatment={selectedTreatment}
                          strengthOptions={strengthOptions}
                          addOnDetails={addOnDetails}
                          setAddOnDetails={setAddOnDetails}
                        />
                      ))}
                    </div>
                    <div className="text-center">
                      {selectedAddonProducts.length === 0 ? (
                        <Button
                          size="large"
                          variant="secondaryInfo"
                          className="my-10 text-font-size-base font-normal px-5 py-2 !rounded-full !bg-pure-white"
                          onClick={handleCheckout}
                          isLoading={
                            delete_loading ?? addToBasketLoading ?? loading
                          }
                          disabled={basketButtonDisabled}
                        >
                          Skip add-ons and go to basket
                        </Button>
                      ) : (
                        <Button
                          size="large"
                          variant="primary"
                          className="my-10 text-font-size-base font-medium text-forge-grey-600 px-5 py-2 !rounded-full !bg-primary-red-600"
                          onClick={handleCheckout}
                          isLoading={
                            delete_loading ?? addToBasketLoading ?? loading
                          }
                          disabled={basketButtonDisabled}
                        >
                          Continue to basket
                        </Button>
                      )}

                      <div
                        className="flex items-center justify-center gap-1 cursor-pointer text-primary-blue-600 hover:text-primary-blue-800 ml-2 mt-8"
                        onClick={() => setCurrentStep(2)}
                      >
                        <AngleRight className="rotate-180 stroke-forge-grey-600" />
                        <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
                          Go back
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {currentStep != 3 && (
                <div className="md:mb-30 mx-auto">
                  <ul className="flex items-center justify-center gap-3">
                    <Link href="">
                      <li className="bg-[#B2FCE4] border-forge-grey-200 px-2 py-[10px] rounded cursor-pointer">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="27"
                          height="6"
                          viewBox="0 0 27 6"
                          fill="none"
                        >
                          <path
                            d="M2.63987 3.2814C2.63987 2.84866 2.31164 2.54452 1.90846 2.54452C1.50528 2.54452 1.17705 2.85378 1.17705 3.2814C1.17705 3.7039 1.50528 4.0183 1.90846 4.0183C2.31205 4.0179 2.63987 3.71415 2.63987 3.2814ZM2.64563 4.5694V4.23447C2.44671 4.46644 2.15061 4.61042 1.79603 4.61042C1.05926 4.61042 0.5 4.04354 0.5 3.2814C0.5 2.524 1.08068 1.94727 1.8125 1.94727C2.1568 1.94727 2.44714 2.09165 2.64604 2.31808V1.99342H3.30744V4.5694H2.64563Z"
                            fill="black"
                          />
                          <path
                            d="M6.52038 3.99848C6.28893 3.99848 6.22469 3.91602 6.22469 3.69985V2.55624H6.64969V1.9945H6.22469V1.36609H5.54682V1.9945H4.67374V1.83789C4.67374 1.62132 4.75982 1.53887 4.99662 1.53887H5.14529V1.03906H4.81912C4.25985 1.03906 3.99628 1.21421 3.99628 1.74992V1.99411H3.61987V2.55585H3.99628V4.57008H4.67416V2.55585H5.54723V3.81819C5.54723 4.34364 5.75686 4.57048 6.30541 4.57048H6.65505V3.99848H6.52038Z"
                            fill="black"
                          />
                          <path
                            d="M8.95118 3.04985C8.90299 2.71492 8.6176 2.51413 8.28442 2.51413C7.95084 2.51413 7.67657 2.7098 7.60696 3.04985H8.95118ZM7.6012 3.45182C7.6498 3.83289 7.93478 4.04947 8.29513 4.04947C8.58012 4.04947 8.80086 3.92046 8.92975 3.71454H9.62369C9.46225 4.26051 8.95118 4.61081 8.27908 4.61081C7.46694 4.61081 6.89697 4.06484 6.89697 3.28692C6.89697 2.509 7.49948 1.94727 8.29554 1.94727C9.09697 1.94727 9.67765 2.51415 9.67765 3.28692C9.67765 3.34374 9.67229 3.40015 9.66158 3.45182H7.6012Z"
                            fill="black"
                          />
                          <path
                            d="M13.9874 3.2814C13.9874 2.86404 13.6592 2.54452 13.256 2.54452C12.8528 2.54452 12.5246 2.85378 12.5246 3.2814C12.5246 3.7039 12.8528 4.0183 13.256 4.0183C13.6592 4.0179 13.9874 3.69877 13.9874 3.2814ZM11.8574 1.99342H12.5188V2.32834C12.7177 2.09125 13.0134 1.94727 13.3684 1.94727C14.0945 1.94727 14.6645 2.51926 14.6645 3.27628C14.6645 4.03368 14.0838 4.61081 13.3524 4.61081C13.0134 4.61081 12.7338 4.48182 12.5402 4.26565V5.62937H11.8574V1.99342Z"
                            fill="black"
                          />
                          <path
                            d="M17.0488 3.2814C17.0488 2.84866 16.721 2.54452 16.3174 2.54452C15.9142 2.54452 15.586 2.85378 15.586 3.2814C15.586 3.7039 15.9142 4.0183 16.3174 4.0183C16.721 4.0179 17.0488 3.71415 17.0488 3.2814ZM17.0546 4.5694V4.23447C16.8557 4.46644 16.5595 4.61042 16.2049 4.61042C15.4682 4.61042 14.9089 4.04354 14.9089 3.2814C14.9089 2.524 15.4896 1.94727 16.221 1.94727C16.5653 1.94727 16.8557 2.09165 17.0546 2.31808V1.99342H17.716V4.5694H17.0546Z"
                            fill="black"
                          />
                          <path
                            d="M10.6653 2.24589C10.6653 2.24589 10.8337 1.94727 11.246 1.94727C11.4222 1.94727 11.5363 2.00525 11.5363 2.00525V2.66247C11.5363 2.66247 11.2876 2.51532 11.059 2.54491C10.8304 2.57449 10.6859 2.77568 10.6867 3.04472V4.56979H10.0039V1.99381H10.6653V2.24589Z"
                            fill="black"
                          />
                          <path
                            d="M20.8047 1.99414L19.1347 5.6218H18.4305L19.0861 4.21942L17.9775 1.99414H18.7757L19.4243 3.48095L20.0898 1.99414H20.8047Z"
                            fill="black"
                          />
                          <path
                            d="M26.1355 1.93554L24.4799 1.02034C23.9939 0.751697 23.3865 1.0874 23.3865 1.62508V1.71897C23.3865 1.80378 23.4338 1.88228 23.5104 1.92449L23.823 2.09728C23.9148 2.14817 24.0293 2.08465 24.0293 1.98327V1.74974C24.0293 1.63297 24.1612 1.55999 24.2666 1.61838L25.7005 2.41129C25.8061 2.46967 25.8061 2.61563 25.7005 2.67362L24.2666 3.46653C24.1612 3.52492 24.0293 3.45193 24.0293 3.33516V3.2109C24.0293 2.67322 23.4219 2.33712 22.9356 2.60615L21.28 3.52136C20.794 3.79001 20.794 4.46221 21.28 4.73084L22.9356 5.64605C23.4214 5.91468 24.0293 5.57898 24.0293 5.04131V4.94742C24.0293 4.8626 23.982 4.78449 23.9054 4.74188L23.5928 4.56871C23.501 4.51782 23.3865 4.58133 23.3865 4.68272V4.91626C23.3865 5.03303 23.2548 5.10599 23.1492 5.04761L21.7153 4.2547C21.6099 4.19632 21.6099 4.05037 21.7153 3.99198L23.1492 3.19906C23.2548 3.14068 23.3865 3.21366 23.3865 3.33043V3.4547C23.3865 3.99237 23.9939 4.32848 24.4799 4.05944L26.1355 3.14423C26.6215 2.87637 26.6215 2.20418 26.1355 1.93554Z"
                            fill="black"
                          />
                        </svg>
                      </li>
                    </Link>
                    <Link href="">
                      <li className="text-font-size-sm font-normal text-forge-grey-600 cursor-pointer">
                        Pay in 4
                      </li>
                    </Link>
                    <Link href="">
                      <li className="bg-pure-white">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="35"
                          height="24"
                          viewBox="0 0 35 24"
                          fill="none"
                        >
                          <rect
                            x="1"
                            y="0.5"
                            width="33"
                            height="23"
                            rx="3.5"
                            fill="white"
                          />
                          <rect
                            x="1"
                            y="0.5"
                            width="33"
                            height="23"
                            rx="3.5"
                            stroke="#EAECF0"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M9.94921 8.34316C9.66382 8.69506 9.20721 8.97261 8.7506 8.93296C8.69353 8.45715 8.91707 7.95161 9.17867 7.63936C9.46406 7.27755 9.96348 7.01983 10.3678 7C10.4153 7.49563 10.2298 7.98135 9.94921 8.34316ZM10.363 9.02712C9.96071 9.003 9.59366 9.15319 9.29718 9.2745C9.10639 9.35256 8.94483 9.41867 8.82191 9.41867C8.68397 9.41867 8.51574 9.34903 8.32685 9.27084L8.32685 9.27084C8.07935 9.16838 7.79638 9.05124 7.49964 9.05686C6.81948 9.06677 6.18688 9.46823 5.83967 10.1076C5.12621 11.3863 5.65417 13.2796 6.34384 14.3205C6.68155 14.8359 7.08584 15.4009 7.61855 15.3811C7.85291 15.3719 8.0215 15.2973 8.19597 15.2202C8.39683 15.1314 8.60549 15.0391 8.93131 15.0391C9.24582 15.0391 9.44536 15.129 9.6369 15.2152C9.81903 15.2973 9.99393 15.376 10.2536 15.3712C10.8053 15.3613 11.1525 14.8557 11.4902 14.3403C11.8547 13.7871 12.0148 13.2471 12.0391 13.1652L12.042 13.1557C12.0414 13.1551 12.0369 13.153 12.0289 13.1492C11.9071 13.0911 10.976 12.6469 10.967 11.4557C10.9581 10.4559 11.7056 9.94935 11.8233 9.86961L11.8233 9.8696C11.8304 9.86476 11.8353 9.86149 11.8374 9.85978C11.3618 9.12625 10.6198 9.04695 10.363 9.02712ZM14.1824 15.3167V7.5898H16.9649C18.4013 7.5898 19.4049 8.62071 19.4049 10.1274C19.4049 11.6341 18.3822 12.675 16.9268 12.675H15.3334V15.3167H14.1824ZM15.3333 8.60088H16.6603C17.6592 8.60088 18.2299 9.15599 18.2299 10.1324C18.2299 11.1088 17.6592 11.6688 16.6556 11.6688H15.3333V8.60088ZM23.2053 14.3898C22.9009 14.9945 22.2302 15.3761 21.5072 15.3761C20.4371 15.3761 19.6903 14.712 19.6903 13.7108C19.6903 12.7196 20.4133 12.1496 21.7498 12.0653L23.1862 11.9761V11.5499C23.1862 10.9204 22.7915 10.5784 22.0875 10.5784C21.5072 10.5784 21.0839 10.8907 20.9983 11.3665H19.9614C19.9947 10.3653 20.8984 9.63675 22.1208 9.63675C23.4383 9.63675 24.2945 10.3554 24.2945 11.4706V15.3167H23.229V14.3898H23.2053ZM21.8163 14.4592C21.2027 14.4592 20.8127 14.1519 20.8127 13.6811C20.8127 13.1954 21.1885 12.9129 21.9067 12.8683L23.1861 12.784V13.2202C23.1861 13.9438 22.5964 14.4592 21.8163 14.4592ZM27.8284 15.619C27.367 16.9721 26.8391 17.4181 25.7166 17.4181C25.631 17.4181 25.3456 17.4082 25.279 17.3884V16.4616C25.3503 16.4715 25.5263 16.4814 25.6167 16.4814C26.1256 16.4814 26.411 16.2584 26.587 15.6785L26.6916 15.3365L24.7415 9.7111H25.9449L27.3004 14.2759H27.3242L28.6798 9.7111H29.8499L27.8284 15.619Z"
                            fill="black"
                          />
                        </svg>
                      </li>
                    </Link>
                    <Link href="">
                      <li className="bg-pure-white border border-forge-grey-200 rounded px-1 py-[6px]">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="25"
                          height="11"
                          viewBox="0 0 25 11"
                          fill="none"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M11.5579 8.52782V5.59317H13.0725C13.6931 5.59317 14.217 5.3852 14.6441 4.97505L14.7466 4.87106C15.5266 4.02186 15.4754 2.69896 14.6441 1.91331C14.2284 1.49737 13.659 1.27207 13.0725 1.28363H10.6411V8.52782H11.5579ZM11.558 4.70348V2.17321H13.0956C13.4259 2.17321 13.7391 2.3003 13.9726 2.53137C14.4681 3.01663 14.4795 3.82539 14.0011 4.32798C13.7676 4.57639 13.4373 4.71503 13.0956 4.70348H11.558ZM19.0228 3.95829C18.6299 3.59435 18.0947 3.40949 17.4171 3.40949C16.5459 3.40949 15.8911 3.733 15.4583 4.37423L16.2669 4.88837C16.563 4.44933 16.9673 4.22981 17.4797 4.22981C17.8043 4.22981 18.1175 4.35112 18.3623 4.57064C18.6015 4.77861 18.7381 5.07901 18.7381 5.39674V5.61048C18.3851 5.41407 17.941 5.31008 17.3943 5.31008C16.7566 5.31008 16.2441 5.46028 15.8626 5.76646C15.4811 6.07263 15.2875 6.47701 15.2875 6.99115C15.2761 7.45908 15.4754 7.9039 15.8285 8.2043C16.1872 8.5278 16.6427 8.68955 17.1779 8.68955C17.81 8.68955 18.3111 8.40649 18.6926 7.84035H18.7324V8.5278H19.6093V5.47184C19.6093 4.8306 19.4157 4.32224 19.0228 3.95829ZM16.5347 7.61507C16.3467 7.47643 16.2328 7.25113 16.2328 7.0085C16.2328 6.73699 16.3581 6.51169 16.603 6.33261C16.8536 6.15352 17.1668 6.06109 17.537 6.06109C18.0495 6.05532 18.4482 6.17085 18.7329 6.40193C18.7329 6.79476 18.5792 7.13559 18.2773 7.42443C18.004 7.70172 17.6338 7.8577 17.2465 7.8577C16.9903 7.86348 16.7397 7.77682 16.5347 7.61507ZM21.5795 10.7057L24.6429 3.57124H23.6464L22.2286 7.12979H22.2115L20.7595 3.57124H19.7631L21.7731 8.21006L20.6343 10.7057H21.5795Z"
                            fill="#3C4043"
                          />
                          <path
                            d="M8.39287 4.9567C8.39287 4.67364 8.37009 4.39057 8.32454 4.11328H4.45825V5.71347H6.67325C6.58215 6.22762 6.28605 6.68977 5.8533 6.97861V8.01845H7.17433C7.94873 7.29634 8.39287 6.22762 8.39287 4.9567Z"
                            fill="#2E6AEF"
                          />
                          <path
                            d="M4.45842 9.02425C5.56307 9.02425 6.4969 8.65453 7.17449 8.01907L5.85347 6.97924C5.48335 7.23342 5.01074 7.37784 4.45842 7.37784C3.38793 7.37784 2.48257 6.64418 2.15801 5.66211H0.797119V6.73661C1.4918 8.14039 2.90962 9.02425 4.45842 9.02425Z"
                            fill="#34A853"
                          />
                          <path
                            d="M2.15822 5.66118C1.98737 5.14704 1.98737 4.58669 2.15822 4.06677V2.99805H0.797116C0.210532 4.17075 0.210532 5.5572 0.797116 6.72991L2.15822 5.66118Z"
                            fill="#FBBC04"
                          />
                          <path
                            d="M4.45842 2.35174C5.04491 2.34018 5.60862 2.56548 6.02998 2.97564L7.20296 1.7856C6.45704 1.08083 5.47766 0.693776 4.45842 0.70533C2.90962 0.70533 1.4918 1.59497 0.797119 2.99875L2.15801 4.07325C2.48257 3.0854 3.38793 2.35174 4.45842 2.35174Z"
                            fill="#EA4335"
                          />
                        </svg>
                      </li>
                    </Link>
                    <Link href="">
                      <li>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="35"
                          height="24"
                          viewBox="0 0 35 24"
                          fill="none"
                        >
                          <rect
                            x="1"
                            y="0.5"
                            width="33"
                            height="23"
                            rx="3.5"
                            fill="white"
                          />
                          <rect
                            x="1"
                            y="0.5"
                            width="33"
                            height="23"
                            rx="3.5"
                            stroke="#EAECF0"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M11.2503 15.8579H9.19056L7.646 9.79198C7.57269 9.51295 7.41703 9.26627 7.18806 9.15001C6.61664 8.85784 5.98696 8.62531 5.30005 8.50804V8.2745H8.61813C9.07607 8.2745 9.41953 8.62531 9.47677 9.03274L10.2782 13.4083L12.3369 8.2745H14.3394L11.2503 15.8579ZM15.4843 15.8579H13.539L15.1408 8.2745H17.0861L15.4843 15.8579ZM19.6028 10.3753C19.66 9.96689 20.0035 9.73335 20.4042 9.73335C21.0338 9.67471 21.7197 9.79199 22.2922 10.0832L22.6356 8.45042C22.0632 8.21688 21.4335 8.09961 20.8621 8.09961C18.9741 8.09961 17.6003 9.15002 17.6003 10.6078C17.6003 11.7169 18.5734 12.2992 19.2603 12.65C20.0035 12.9998 20.2897 13.2334 20.2324 13.5832C20.2324 14.1079 19.66 14.3414 19.0886 14.3414C18.4017 14.3414 17.7147 14.1665 17.0861 13.8743L16.7426 15.5081C17.4295 15.7992 18.1727 15.9165 18.8596 15.9165C20.9766 15.9741 22.2922 14.9247 22.2922 13.3496C22.2922 11.3661 19.6028 11.2498 19.6028 10.3753ZM29.1 15.8579L27.5555 8.2745H25.8965C25.553 8.2745 25.2095 8.50804 25.0951 8.85784L22.2349 15.8579H24.2374L24.6371 14.7498H27.0976L27.3265 15.8579H29.1ZM26.1827 10.3167L26.7541 13.1747H25.1523L26.1827 10.3167Z"
                            fill="#172B85"
                          />
                        </svg>
                      </li>
                    </Link>
                    <Link href="">
                      <li className="bg-pure-white border border-forge-grey-200 rounded px-1 py-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="23"
                          height="14"
                          viewBox="0 0 23 14"
                          fill="none"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M11.679 11.8288C10.4949 12.8268 8.95902 13.4293 7.28069 13.4293C3.53582 13.4293 0.5 10.4296 0.5 6.7293C0.5 3.02899 3.53582 0.0292969 7.28069 0.0292969C8.95902 0.0292969 10.4949 0.631795 11.679 1.62984C12.863 0.631795 14.3989 0.0292969 16.0773 0.0292969C19.8221 0.0292969 22.858 3.02899 22.858 6.7293C22.858 10.4296 19.8221 13.4293 16.0773 13.4293C14.3989 13.4293 12.863 12.8268 11.679 11.8288Z"
                            fill="#ED0006"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M11.679 11.8288C13.1369 10.5999 14.0614 8.77125 14.0614 6.7293C14.0614 4.68734 13.1369 2.85874 11.679 1.62984C12.863 0.631794 14.3989 0.0292969 16.0772 0.0292969C19.8221 0.0292969 22.8579 3.02899 22.8579 6.7293C22.8579 10.4296 19.8221 13.4293 16.0772 13.4293C14.3989 13.4293 12.863 12.8268 11.679 11.8288Z"
                            fill="#F9A000"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M11.679 11.8278C13.1369 10.5989 14.0614 8.77028 14.0614 6.72834C14.0614 4.6864 13.1369 2.85781 11.679 1.62891C10.2211 2.85781 9.29663 4.6864 9.29663 6.72834C9.29663 8.77028 10.2211 10.5989 11.679 11.8278Z"
                            fill="#FF5E00"
                          />
                        </svg>
                      </li>
                    </Link>
                  </ul>
                  {currentStep === 0 && (
                    <div className="text-center">
                      <img
                        className="md:my-16 my-12 mx-auto"
                        src={`${process.env.NODE_ENV === "production" ? "/users/dashed-divider-300.png" : "/dashed-divider-300.png"}`}
                        alt="divider"
                      />
                      <h4 className="text-font-size-lg font-normal text-forge-dark-grey-900 mb-3">
                        Can't find what you're looking for?
                      </h4>
                      <p className="text-font-size-sm-xs font-normal text-forge-dark-grey-700">
                        Treatments shown are the most suitable for you based on
                        your assessment answers.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </main>
          </div>
          {/* main footer starts here */}
          <img
            className="md:hidden block"
            src={`${process.env.NODE_ENV === "production" ? "/users/dashed-divider.png" : "/dashed-divider.png"}`}
            alt="divider"
          />
          <div className="bg-pure-white py-10 md:px-0 px-4">
            <div className="max-w-[1280px] mx-auto">
              <div className="mx-10 flex md:flex-row flex-col md:justify-between justify-center">
                <div className="flex md:flex-row flex-col flex-wrap items-center gap-6 sm:flex-row sm:gap-[31px]">
                  <div className="min-w-fit h-14 sm:h-[38px]">
                    <img
                      className="h-14 sm:h-[38px]"
                      src={`${process.env.NODE_ENV === "production" ? "/users/footer-logo-1.png" : "/footer-logo-1.png"}`}
                      alt=""
                    />
                  </div>
                  {/* <div className="min-w-fit h-6 flex items-center gap-2">
                    <FooterIconOne />
                    <FooterIconTwo />
                  </div> */}
                  <div className="min-w-fit">
                    <FooterIconThree />
                  </div>
                </div>
                <div className="md:text-left text-center md:py-0 py-6">
                  <div className="text-[10px] md:text-font-size-sm-xs font-normal text-forge-grey-500 mb-2">
                    <p>
                      Copyright © 2013 - 2025 Simple Online Doctor Ltd. All
                      rights reserved.
                    </p>
                    <p>
                      Data security and protection policies available by
                      request.
                    </p>
                  </div>
                  <div className="flex justify-center md:justify-start gap-[19px]">
                    <a
                      href={process.env.NEXT_PUBLIC_TERM_POLICY_API_URL}
                      className="text-[10px] md:text-font-size-sm-xs font-normal text-primary-red-600 underline cursor-pointer"
                    >
                      Terms & Condition
                    </a>
                    <a
                      href={process.env.NEXT_PUBLIC_PRIVACY_POLICY_API_URL}
                      className="text-[10px] md:text-font-size-sm-xs font-normal text-primary-red-600 underline cursor-pointer"
                    >
                      Privacy Policy
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        !loadingProducts &&
        (productResponse?.length === 0 ||
          productResponse === undefined ||
          productResponse === null) && (
          <div className="flex items-center justify-center min-h-screen py-10">
            <div className="flex flex-col items-center justify-center">
              <h2 className="text-forge-dark-grey-900 text-font-size-xl font-semibold mb-4">
                No Product Found
              </h2>
              <p className="text-forge-dark-grey-600 text-font-size-base text-center mb-6">
                No products found based on your assessment answers. Please go
                back to the assessment and fill it out again.
              </p>
              <Button
                size="large"
                variant="primary"
                type="button"
                name="go-back"
                className="!rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12"
                bgColor="bg-primary-red-600"
                textColor="text-pure-white"
                hoverClass="hover:transition-opacity hover:bg-primary-red-700"
                focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
                onClick={() => router.back()}
              >
                Go Back
              </Button>
            </div>
          </div>
        )
      )}
    </>
  );
};

export default Treatments;
