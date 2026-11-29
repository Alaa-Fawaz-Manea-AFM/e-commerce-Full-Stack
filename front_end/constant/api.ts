import {
  IAdminDashboard,
  IAdminDashboardCounts,
  IPartialProduct,
} from "@/types";
import { toast } from "react-toastify";
import { SetStateAction } from "react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import axios from "axios";
import { DataActions } from "@/actions/dataActions";

export const ROLE_ADMIN = process.env.NEXT_PUBLIC_ROLE_ADMIN;

export const formatDate = (createdAt: string) => {
  const date = new Date(createdAt);

  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

export const addProduct = async (
  router: AppRouterInstance,
  images: File[],
  productObj: IPartialProduct,
  setDisableBtn: React.Dispatch<SetStateAction<boolean>>,
  setProducts: React.Dispatch<SetStateAction<IAdminDashboard>>,
  setAdminCounts: React.Dispatch<SetStateAction<IAdminDashboardCounts | null>>,
) => {
  setDisableBtn(true);
  const imgFormData = new FormData();
  imgFormData.append("folderName", "products");

  const newImages = images.filter(
    (image): image is File => image instanceof File,
  );

  if (newImages[0]) {
    imgFormData.append("coverFileName", newImages[0].name);
  }

  newImages.forEach((file) => {
    imgFormData.append("file", file);
  });

  const uploadRes = await axios.post("/api/fileupload", imgFormData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  if (uploadRes.status !== 200 || !uploadRes.data.images) {
    throw new Error(uploadRes.data?.msg || "Failed to upload images");
  }

  const finalImages: string[] = uploadRes.data.images.map(
    (img: { url: string }) => img.url,
  );

  const imageCover = finalImages.shift();

  if (!imageCover) {
    throw new Error("Cover image upload failed");
  }

  const finalProductObj = {
    ...productObj,
    categoryId: productObj?.category?.id,
    imageCover,
    images: finalImages,
  };
  const result = await DataActions(
    "post",
    "products",
    undefined,
    finalProductObj,
  );
  if (!result.success) {
    toast.error(result.message);
    setDisableBtn(false);
    return;
  }

  setProducts((pre) => ({
    ...pre,
    products: [result.data, ...(pre?.products || [])].slice(0, 10),
  }));

  setAdminCounts((pre) => {
    if (!pre) return pre;

    return {
      ...pre,
      productCounts: pre.productCounts + 1,
    };
  });

  toast.success(result.message);
  router.push("/admin");
  setDisableBtn(false);
};

export const updateProduct = async (
  router: AppRouterInstance,
  images: (string | File)[],
  productObj: IPartialProduct,
  setDisableBtn: React.Dispatch<SetStateAction<boolean>>,
  setProducts: React.Dispatch<SetStateAction<IAdminDashboard>>,
) => {
  try {
    setDisableBtn(true);

    const oldUrls = images.filter(
      (img): img is string => typeof img === "string",
    );

    const newFiles = images.filter((img): img is File => img instanceof File);

    let finalImages = [...oldUrls];

    if (newFiles.length > 0) {
      const imgFormData = new FormData();
      imgFormData.append("folderName", "products");
      imgFormData.append("coverFileName", newFiles[0].name);

      newFiles.forEach((file) => {
        imgFormData.append("file", file);
      });

      const uploadRes = await axios.post("/api/fileupload", imgFormData);

      if (uploadRes.status === 200 && uploadRes.data?.images) {
        const uploadedNewImages: string[] = uploadRes.data.images.map(
          (img: { url: string }) => img.url,
        );

        finalImages = [...finalImages, ...uploadedNewImages];
      } else {
        throw new Error("Failed to upload new images");
      }
    }

    const imageCover = finalImages.shift();

    if (!imageCover) {
      throw new Error("Product cover image is required");
    }

    const finalProductObj = {
      ...productObj,
      categoryId: productObj?.category?.id,
      imageCover,
      images: finalImages,
    };

    const result = await DataActions(
      "patch",
      `products/${productObj.id}`,
      undefined,
      finalProductObj,
    );
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    setProducts((pre) => {
      if (!pre) return pre;
      return {
        ...pre,
        products: pre.products?.map((prod) =>
          prod.id === productObj.id ? { ...prod, ...finalProductObj } : prod,
        ),
      };
    });

    toast.success(result.message);
    router.push("/admin");
  } catch (err) {
    if (axios.isAxiosError(err)) {
      toast.error(err.response?.data?.message || "Oops, Please try again");
    } else {
      toast.error(
        err instanceof Error ? err.message : "Oops, Please try again",
      );
    }
  } finally {
    setDisableBtn(false);
  }
};
