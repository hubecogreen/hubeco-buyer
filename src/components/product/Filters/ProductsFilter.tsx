"use client";
import React, { memo, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import useApi from "@/components/Fetcher/useAPI";
import * as getEndpoint from "../../../network/EndPoints";
import toast from "react-hot-toast";
import { PriceRangeSlider } from "./RangeSlider";
// import { useDispatch } from "react-redux";
// import store from "@/reduxStore";
import VendorFiltersList from "./productfilters/VendorFiltersList";
// import { Input } from "@/components/ui/input";
import CategoryFiltersList from "./productfilters/CategoryFiltersList";
import AttributeFilters from "./productfilters/AttributeFilters";
import { IoClose } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";

interface FilterProps {
  onVendorSelectionChange: (data: any) => void; // Function prop to handle selected vendors
  onChildCategorySelectionChange: (data: any) => void;
  onSubCategorySelectionChange: (data: any) => void;
  onPirceRangeChange: (data: any) => void;
  onSelectAttributeChange: (data: any) => void;
  sameDayDelivery?: boolean;
  onSameDayDeliveryChange?: (value: boolean) => void;
}

const FiltersSidebar: React.FC<FilterProps> = ({
  onVendorSelectionChange,
  onChildCategorySelectionChange,
  onSubCategorySelectionChange,
  onPirceRangeChange,
  onSelectAttributeChange,
  sameDayDelivery = false,
  onSameDayDeliveryChange,
}) => {
  const [minPrice, setMinPrice] = useState<any>(null);
  const [maxPrice, setMaxPrice] = useState<any>(null);
  const [priceRange, setPriceRange] = useState<any>([0, 98432432]);
  const [selectedFilters, setSelectedFilters] = useState<any>({
    vendors: [],
    categories: [],
    childCats: [],
    attributes: [],
    priceRange: [],
  });
  const router = useRouter();
  const [refreshp, setRefreshp] = useState<any>(0);
  const [refresht, setRefresht] = useState<any>(0);
  const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").toLowerCase();
  const isProduction =
  apiBaseUrl.length > 0 &&
  !apiBaseUrl.includes("uat") &&
  !apiBaseUrl.includes("dev") &&
  !apiBaseUrl.includes("localhost");


  // State Management
  const buyerInfo = sessionStorage.getItem("buyerUserInfo") as any;
  const prefferedPlan = JSON.parse(buyerInfo)?.preferredPlan;
  const buyerType = JSON.parse(buyerInfo)?.buyerInfo?.buyerType;
  const [totalPage, setTotalPage] = useState(0);
  const [page, setPage] = useState(1);
  const [productsData, setProductsData] = useState<any>([]);
  const [limit, setLimit] = useState(12);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [gridLoading, setGridLoading] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Filter States
  const [planType, setPlanType] = useState<string>(prefferedPlan || null);
  const [brandCode, setBrandCode] = useState("");
  const [purchaseType, setPurchaseType] = useState("");
  const [isSingle, setIsSingle] = useState(false);
  const [catId, setCatId] = useState<any>(null);
  const [subCatId, setSubCatId] = useState<any>(null);
  const [childCatId, setChildCatId] = useState<any>(null);
  const [country, setCountry] = useState("");
  const [status, setStatus] = useState("");
  const [isReturnable, setIsReturnable] = useState(false);
  const [isRefundable, setIsRefundable] = useState(false);
  const [isCancellable, setIsCancellable] = useState(false);
  const [vendorCode, setVendorCode] = useState<any>([]);
  const [vendorSlug, setVendorSlug] = useState("");
  const [priceRangeObj, setPriceRangeObj] = useState<any>([]);
  const [selectedAttributes, setSelectedAttributes] = useState<any>([]);
  const [sortBy, setSortBy] = useState("");
  const [filter, setFilter] = useState();
  const [paramsObj, setParamsObj] = useState()


  const { callApi } = useApi();

  useEffect(() => {
    const timeout = setTimeout(() => {
      getFliters();
    }, 300); // wait 400ms after last change

    // Cleanup previous timeout if any dependency changes again
    return () => clearTimeout(timeout);
  }, [catId, subCatId, childCatId, selectedAttributes]);


  // useEffect(() => {
  //   // Update price range whenever minPrice or maxPrice changes
  //   setPriceRange([minPrice, maxPrice]);
  // }, [minPrice, maxPrice]);

  const buildUrl = (baseUrl: string, params: Record<string, any>) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        queryParams.append(key, String(value));
      }
    });
    return `${baseUrl}?${queryParams.toString()}`;
  };

  const getFliters = async () => {
    setGridLoading(true);
    try {
      const params = {
        page: page || null,
        limit,
        searchTerm: searchTerm || null,
        planType: planType === "FREE" || planType === "PAID" ? planType : undefined,
        brandId: brandCode || null,
        purchaseType: purchaseType || null,
        isSingleProduct: isSingle || null,
        categoryId: catId || null,
        // subCategoryId: subCatId || null,
        // ✅ Handle multiple subcategories
        subCategoryId: subCatId && Array.isArray(subCatId)
          ? subCatId.join(',')  // "id1,id2,id3"
          : subCatId || null,
        // ✅ Handle multiple child categories
        childCategories: childCatId && Array.isArray(childCatId)
          ? childCatId.join(',')  // Join multiple IDs with comma
          : childCatId || null,

        targetCustomer: buyerType || null,
        countryOfOrigin: country || null,
        status: status || null,
        isReturnable: isReturnable || null,
        isCancellable: isCancellable || null,
        priceRange: priceRangeObj ? priceRangeObj.join("-") : null,
        isRefundable: isRefundable || null,
        vendorIdOrSlug: vendorCode || null,
        PriceSort: sortBy || null,
        productAttributes: selectedAttributes || null,
      };
      // const result = (await callApi(getEndpoint.default.FLITERS, "GET")) as any;
      // console.log("check in product productfilter.tsx", selectedAttributes);
      const apiUrl = buildUrl(getEndpoint.default.FLITERS, params);
      const result = (await callApi(apiUrl, "GET")) as any;
      setFilter(params);

      if (result.data == null) {
        handleApiError(result.errorData);
      } else {
        setMaxPrice(result?.data[1]?.data[0]?.highestAmount);
        setMinPrice(result?.data[1]?.data[0]?.lowestAmount);
        setPriceRange([
          result?.data[1]?.data[0]?.lowestAmount,
          result?.data[1]?.data[0]?.highestAmount,
        ]);
      }
    } catch (error) {
      handleApiError(error);
    }
    finally {
      setGridLoading(false);
    }
  };

  const handleApiError = async (err: any) => {
    const result = err?.response;
    if (result?.status === 400) {
      toast.error("Buyer Not Found");
    } else if (result?.status === 404) {
      toast.error("Invalid Request");
    } else {
      toast.error(result?.data?.message);
    }
  };

  // Handle Price Change
  const handlePriceChange = (newRange: [number, number]) => {
    setPriceRange(newRange);
    onPirceRangeChange(newRange);
    setSelectedFilters((prev: any) => ({ ...prev, priceRange: newRange }));
    setPriceRangeObj(newRange);
  };

  const filterWithVendors = (vendors: any) => {
    onVendorSelectionChange(vendors);
    setSelectedFilters((prev: any) => ({ ...prev, vendors }));
    setVendorCode(vendors);
    const params = {
      page: page || null,
      limit,
      searchTerm: searchTerm || null,
      planType:
        planType === "FREE" || planType === "PAID" ? planType : undefined,
      brandId: brandCode || null,
      purchaseType: purchaseType || null,
      isSingleProduct: isSingle || null,
      categoryId: catId || null,
      subCategoryId: subCatId || null,
      childCategories: childCatId || null,
      targetCustomer: buyerType || null,
      countryOfOrigin: country || null,
      status: status || null,
      isReturnable: isReturnable || null,
      isCancellable: isCancellable || null,
      priceRange: priceRangeObj ? priceRangeObj.join("-") : null,
      isRefundable: isRefundable || null,
      vendorIdOrSlug: vendors || null,
      PriceSort: sortBy || null,
      productAttributes: selectedAttributes || null,
    };
    setParamsObj(params)
  };

  const filterWithChildCategories = (childCats: any[]) => {
    // Now handles MULTIPLE child categories
    if (childCats.length > 0) {
      // ✅ Children selected → set all of them
      setChildCatId(childCats); // Pass entire array instead of just first one
    } else {
      // ✅ No children selected → clear
      setChildCatId(null);
    }

    onChildCategorySelectionChange(childCats);
    setSelectedFilters((prev: any) => ({ ...prev, childCats }));
  };


  const filterWithCategories = (categories: any[]) => {
    const subCatIdValue = categories?.length ? categories[0] : null;

    setSubCatId(subCatIdValue);

    // When parent changes, clear child filter
    setChildCatId(null);

    onSubCategorySelectionChange(categories);
    setSelectedFilters((prev: any) => ({ ...prev, categories }));
  };

  // const filterWithAttrs = (attributes: any) => {
  //   // console.log('Original Attributes:', attributes);

  //   // Create a new object to hold the transformed attributes
  //   const transformedAttributes: any = {};

  //   // Iterate through each key in the attributes object
  //   Object.keys(attributes).forEach((key) => {

  //     const values = attributes[key];

  //     // If the value is an array, split into separate entries
  //     if (Array.isArray(values)) {
  //       values.forEach((value) => {
  //         // console.log('cevwrbte',key,value)
  //         if (!transformedAttributes[key]) {
  //           transformedAttributes[key] = [value];
  //         } else {
  //           transformedAttributes[key] = [value];
  //         }
  //       });
  //     } else {
  //       // If it's not an array, copy as-is
  //       transformedAttributes[key] = values;
  //     }
  //   });

  //   // console.log('Transformed Attributes:', transformedAttributes);
  //   onSelectAttributeChange(transformedAttributes);
  //   setSelectedFilters((prev: any) => ({ ...prev, attributes: transformedAttributes }));

  // };

  const filterWithAttrs = (attributes: any) => {

    // console.log('check waht are coming before', attributes)
    // const transformedAttributes = [] as any;

    // // Iterate over each key in the attributes object
    // Object.keys(attributes).forEach((key) => {
    //   const values = attributes[key];

    //   if (Array.isArray(values)) {
    //     values.forEach((value) => {
    //       transformedAttributes.push(`${key}:${value}`);
    //     });
    //   } else {
    //     transformedAttributes.push(`${key}:${values}`);
    //   }
    // });
    onSelectAttributeChange(attributes);
    setSelectedFilters((prev: any) => ({
      ...prev,
      attributes: attributes,
    }));
    setSelectedAttributes(attributes)
  };

  // const filterWithAttrs = (data: any) => {
  //   setSelectedAttributes(data);
  // };

  // alert(`'current value of refreshp: ${refreshp}`)

  const handleClearAll = () => {
    setSelectedFilters({
      vendors: [],
      categories: [],
      childCats: [],
      attributes: [],
      priceRange: [],
    });

    // ✅ Clear all states
    setVendorCode([]);
    setSubCatId(null);
    setChildCatId(null);
    setPriceRangeObj([]);
    setSelectedAttributes([]);

    onVendorSelectionChange([]);
    onChildCategorySelectionChange([]);
    onSubCategorySelectionChange([]);
    onPirceRangeChange([]);
    onSelectAttributeChange([]);
    onSameDayDeliveryChange?.(false);

    setRefresht((refresht: any) => refresht + 1);
    setRefreshp((refreshp: any) => refreshp + 1);

    // The selected category is part of the path, so clearing it means leaving the category page
    if (window.location.pathname !== "/products" || window.location.search) {
      router.push("/products");
    }
  };

  return (
    <div className="w-full border-[1.5px] border-primary rounded-[10px] p-4 opacity-90 cursor-pointer text-brown">
      <div className="flex items-center justify-between mb-4  pb-2">
        <h2 className="text-xl font-medium  ">Filters</h2>
        {(sameDayDelivery || Object.entries(selectedFilters).some(([key, filter]) => {
          return (
            key !== "priceRange" && Array.isArray(filter) && filter.length > 0
          );
        })) && (
            <button
              onClick={handleClearAll}
              className="flex items-center cursor-pointer text-sm font-medium text-primary border border-primary bg-cream p-2 rounded h-[35px]"
            >
              <IoClose className="mr-2 text-primary" />
              Clear All
            </button>
          )}
      </div>
      <div className="max-h-[calc(100vh-140px)] lg:max-h-[1030px] overflow-y-auto no-scrollbar pb-[50px] md:pb-4">
        {/* CATEGORIES FILTER */}
        <CategoryFiltersList
          onCategorySelectionChange={filterWithChildCategories}
          onChangeParentSelectionChange={filterWithCategories}
          refresh={refreshp}
        />

        {/* SAME DAY DELIVERY FILTER: products the vendor marked isSameDayDelivery */}
        {onSameDayDeliveryChange && (
          <div className="mt-2 mb-4 pb-4 border-b border-primary">
            <h3 className="text-sm font-semibold mb-3">DELIVERY</h3>
            <div className="flex items-center">
              <Checkbox
                id="filter-same-day-delivery"
                className="mr-3 data-[state=unchecked]:bg-cream data-[state=unchecked]:border-brown data-[state=checked]:bg-brown data-[state=checked]:border-brown data-[state=checked]:text-cream"
                checked={sameDayDelivery}
                onCheckedChange={(checked) => onSameDayDeliveryChange(checked === true)}
              />
              <label htmlFor="filter-same-day-delivery" className="text-sm">
                Same Day Delivery
              </label>
            </div>
          </div>
        )}

        {/* PRICE RANGE FILTER */}
        {!isProduction &&<div className="mt-2 mb-4 border-b border-primary">
          <h3 className="text-sm font-semibold mb-8 flex items-center justify-between">
            PRICE RANGE
          </h3>
          <div className="relative mb-4">
            <PriceRangeSlider
              min={minPrice}
              max={maxPrice}
              step={1}
              value={priceRange}
              onValueChange={handlePriceChange}
              refresh={refresht}
            />
          </div>
        </div>}

        {/* VENDORS FILTER */}
        <VendorFiltersList
          onVendorSelectionChange={filterWithVendors}
          vendors={[]}
          refresh={refreshp}
          filter={filter}
        />

        {/* ATTRIBUTES FILTER */}

        {/* <AttributeFilters
          onSelectAttributeSelection={filterWithAttrs}
          refresh={refreshp}
          catId={catId}
          subCatId={subCatId}
          childCatId={childCatId}
          check={paramsObj}
        /> */}
      </div>
    </div>
  );
};

export default FiltersSidebar;
